"""Offline example: pip install fastapi==0.128.2 httpx==0.28.1 pydantic==2.13.5."""
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field


def create_app(provider, timeout=0.1):
    app = FastAPI()

    class Question(BaseModel):
        question: str = Field(min_length=1, max_length=200)

    class Answer(BaseModel):
        answer: str

    @app.post('/answer', response_model=Answer)
    async def answer(body: Question):
        if not body.question.strip():
            raise HTTPException(422, 'Question must not be blank')
        try:
            result = await asyncio.wait_for(provider(body.question), timeout)
        except TimeoutError:
            raise HTTPException(504, 'Model request timed out') from None
        except OSError:
            raise HTTPException(503, 'Model provider unavailable') from None
        if not isinstance(result, str) or not result.strip():
            raise HTTPException(502, 'Invalid model response')
        return Answer(answer=result)

    return app


async def fake(question):
    return 'Example answer'


async def slow(question):
    await asyncio.sleep(1)
    return 'Too late'


async def unavailable(question):
    raise OSError('Synthetic provider error')


async def invalid(question):
    return None


if __name__ == '__main__':
    payload = {'question': 'What is RAG?'}
    with TestClient(create_app(fake)) as client:
        response = client.post('/answer', json=payload)
        assert response.status_code == 200 and response.json() == {'answer': 'Example answer'}
        assert client.post('/answer', json={'question': ''}).status_code == 422
        assert client.post('/answer', json={'question': '  '}).status_code == 422
    for provider, expected in [(slow, 504), (unavailable, 503), (invalid, 502)]:
        with TestClient(create_app(provider)) as client:
            assert client.post('/answer', json=payload).status_code == expected
    print('6 checks passed; no external requests')
