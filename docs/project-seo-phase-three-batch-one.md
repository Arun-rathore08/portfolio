# Project SEO research register — Phase 3 batch 1

Date: 2026-12-11 IST. Scope: historical Django project case-study content, metadata and internal links. No application implementation changes, client website links, private repository references or live requests. Preserve existing project names, URLs, stacks, development statuses and pinned evidence. Content depth is proportionate to small learning projects.

## Contact Form API
Route: /projects/contact-form-api/
Primary: Django REST Framework contact form API.
Secondary: Django contact form POST API; DRF ModelSerializer validation; Django contact model; contact submission backend; HTTP 201 and 400 responses; contact form database persistence; Python form API.
Intent: historical backend case study, not the current portfolio contact service.
Search-result research: https://www.django-rest-framework.org/api-guide/serializers/ ; https://www.django-rest-framework.org/api-guide/fields/ ; https://stackoverflow.com/questions/54035949/how-to-send-email-when-a-form-gets-submitted-django-rest-framework . These establish existing educational and implementation intent. Distinguish this project by the specific stored fields and response branches; do not claim email delivery.
Evidence: public Contact-form-api revision 9220fe56e1f217f6508d0d35fc5c339b4a89243e, contact/views.py, contact/serializers.py, contact/models.py. POST handler, serializer validation/save, 201 success and 400 invalid data, name/contact limits, email and message fields. No explicit duplicate prevention or rate limiting in inspected handler; global configuration not reviewed. No actual submission.
Headings: contact API; model validation; frontend/response; acceptance.

## User Task Assignment
Route: /projects/user-task-assignment/
Primary: Django user task assignment project.
Secondary: Django task management system; Django ModelForm task assignment; Django pagination; Python Pandas Excel export; Django foreign key task model; user and task list views; Excel export validation.
Intent: historical backend learning project, not a full enterprise task-management system.
Search-result research: https://github.com/badrkamel/Simple-Task-Management-System ; https://github.com/khanwasik1449/Ostad-Module-19-Assignment ; https://pypi.org/project/django-tabular-export/ . Existing systems cover lists, pagination and export. Focus on the actual model and implementation rather than claiming feature parity.
Evidence: User_Task_assignment revision a6b1de10d7590edb9997d72a460d7e3e96183436, assignment/UserTask/views.py, models.py and forms.py. Nullable task foreign key on User with cascade deletion, model forms, ten records per page, full dataset export to Users and Tasks worksheets. Fixed export path and text-mode reading of binary workbook require correction; no export run. No complete authorization claim.
Headings: models and relationships; pagination; export limitations; acceptance.

## Django OpenAI Chatbot
Route: /projects/django-openai-chatbot/
Primary: Django OpenAI chatbot Python.
Secondary: Django chatbot authentication; user-specific chat history; OpenAI API integration with Django; Django JSON chat response; Django Chat model; historical chatbot modernization; mocked LLM response tests.
Intent: historical 2024 learning prototype, distinct from production AI voice agents and generic LLM tutorials.
Search-result research: https://www.freecodecamp.org/news/use-django-to-code-a-chatgpt-clone ; https://github.com/TenKenZero/aichatbot ; https://github.com/nicknabdullah/django_chatgpt . Authentication and history are established patterns; focus on actual code and limitations.
Evidence: ChatBot revision 8ad308dbf982ab9a9d0749d931800f197f293f19, myAI/views.py and myAI/models.py. Login-protected chat and user-filtered records, current-message-only provider prompt, registration redirect precedes confirmation email, historical SDK conventions, error text and datetime timezone import mismatch. No credentials reproduced, no API calls or end-to-end execution. Credential handling requires review before reuse.
Headings: architecture; account/history; provider limitations; acceptance.

## Keyword evidence
Portfolio Analytics Intelligence service_status, quota_status and a Bing keyword research attempt for Django contact form (India/en-IN) all failed with INVALID_ARGUMENT: Error code: INVALID_ARGUMENT; Error: McpServerError: Session terminated. No numeric search demand, current country-specific observations, keyword difficulty or trends obtained in this batch. Qualitative search-result evidence supports retaining current specific primary queries. Do not convert missing observations into zero. Google Ads planning was not used.

## Implementation
- Content: 753447eb11edec56eab2e6aac0cd3e4dcb321553.
- Internal topic map: 751e6e30132fdccbb9b0f1b57a1326bcb9a6dca3.
- Follow-up: release and accessibility regression, numerical keyword evidence, tracker reconciliation. No new indexing requests or spreadsheet changes.
