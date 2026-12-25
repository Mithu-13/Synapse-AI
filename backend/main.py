
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from io import BytesIO
from pathlib import Path
from uuid import uuid4
import json
import re
import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel

app = FastAPI(title="Synapse AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://synapse-ai-platform-mithu-ten.vercel.app",
        "https://synapse-ai-frontend-azure.vercel.app",
        "https://synapse-ai-self.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
     allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://synapse-ai-platform-mithu-ten.vercel.app"
],
allow_credentials=True,
allow_methods=["*"],
allow_headers=["*"],
BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
DATA_FILE = BASE_DIR / "documents.json"

UPLOAD_DIR.mkdir(exist_ok=True)
# Load Gemini API Key
ENV_PATH = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_PATH, override=True)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

print("ENV FILE FOUND:", ENV_PATH.exists())
print("API KEY LOADED:", bool(GEMINI_API_KEY))

if not GEMINI_API_KEY:
    raise ValueError("Gemini API Key not found!")

client = genai.Client(api_key=GEMINI_API_KEY)


def load_documents():
    if not DATA_FILE.exists():
        return []
    try:
        return json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return []


def save_documents(documents):
    DATA_FILE.write_text(
        json.dumps(documents, indent=4),
        encoding="utf-8"
    )


def extract_topics(text):
    topics = []
    seen = set()

    for line in text.splitlines():
        line = line.strip()

        if not line or len(line) < 4 or len(line) > 100:
            continue

        # Detect numbered headings and chapter titles
        match = re.match(
            r"^(?:(?:chapter|unit|module)\s+[\w.-]+[:.)-]?\s*|(?:\d+(?:\.\d+)*[.)]?\s+))(.+)$",
            line,
            re.IGNORECASE
        )

        if match:
            topic = match.group(1).strip()
        else:
            continue

        key = topic.lower()

        if key not in seen and len(topic.split()) <= 12:
            seen.add(key)
            topics.append(topic)

    return topics[:30]


@app.get("/")
def home():
    return {"message": "Synapse AI Backend is running!"}


@app.get("/documents")
def get_documents():
    return {"documents": load_documents()}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    content = await file.read()

    try:
        reader = PdfReader(BytesIO(content))
        extracted_text = ""

        for page in reader.pages:
            extracted_text += page.extract_text() or "\n"

        document_id = str(uuid4())
        saved_path = UPLOAD_DIR / f"{document_id}.pdf"
        saved_path.write_bytes(content)

        topics = extract_topics(extracted_text)

        document = {
            "id": document_id,
            "name": file.filename,
            "pages": len(reader.pages),
            "size": len(content),
            "topics": topics
        }

        documents = load_documents()
        documents.append(document)
        save_documents(documents)

        return {
            **document,
            "text": extracted_text,
            "message": "PDF processed successfully"
        }

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"PDF processing failed: {str(e)}"
        )


@app.delete("/documents/{document_id}")
def delete_document(document_id: str):

    documents = load_documents()

    document = next(
        (item for item in documents if item["id"] == document_id),
        None
    )

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    saved_path = UPLOAD_DIR / f"{document_id}.pdf"

    if saved_path.exists():
        saved_path.unlink()

    documents = [
        item for item in documents
        if item["id"] != document_id
    ]

    save_documents(documents)

    return {"message": "Document deleted successfully"}


class TopicRequest(BaseModel):
    topic: str
    document_id: str | None = None

@app.post("/topic-details")
def get_topic_details(request: TopicRequest):

    documents = load_documents()

    if not documents:
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF first"
        )

    selected = next(
        (
            doc for doc in documents
            if doc["id"] == request.document_id
        ),
        None
    ) if request.document_id else documents[-1]

    if selected is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    pdf_path = UPLOAD_DIR / f"{selected['id']}.pdf"

    if not pdf_path.exists():
        raise HTTPException(
            status_code=404,
            detail="PDF file not found"
        )

    reader = PdfReader(str(pdf_path))

    document_text = "\n".join(
        page.extract_text() or ""
        for page in reader.pages
    )

    prompt = f"""
You are Synapse AI, an educational assistant.

Explain this topic using only the PDF content.

Topic: {request.topic}

PDF Content:
{document_text[:80000]}

Return ONLY valid JSON in this exact structure:

{{
  "explanation": "Simple and clear topic explanation",
  "important_points": [
    "Important point 1",
    "Important point 2"
  ],
  "subtopics": [
    "Related subtopic 1",
    "Related subtopic 2",
    "Related subtopic 3"
  ],
  "example": "One simple example"
}}

Rules:
- Explain in simple language.
- Give 3 to 6 related subtopics if available.
- Subtopics must be supported by the PDF.
- Do not invent information.
- If the topic is not found, explain that clearly.
"""

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        raw_text = response.text or ""

        cleaned_text = raw_text.strip()
        cleaned_text = re.sub(r"^```json\s*", "", cleaned_text)
        cleaned_text = re.sub(r"^```\s*", "", cleaned_text)
        cleaned_text = re.sub(r"\s*```$", "", cleaned_text)

        try:
            result = json.loads(cleaned_text)
        except json.JSONDecodeError:
            result = {
                "explanation": raw_text,
                "important_points": [],
                "subtopics": [],
                "example": ""
            }

        explanation = result.get("explanation", "")
        important_points = result.get("important_points", [])
        subtopics = result.get("subtopics", [])
        example = result.get("example", "")

        formatted_explanation = (
            "1. Topic Explanation\n"
            + explanation
            + "\n\n2. Important Points\n"
            + "\n".join(f"- {point}" for point in important_points)
            + "\n\n3. Related Subtopics\n"
            + "\n".join(f"- {item}" for item in subtopics)
            + "\n\n4. Example\n"
            + example
        )

        return {
            "topic": request.topic,
            "document": selected["name"],
            "explanation": formatted_explanation,
            "subtopics": subtopics
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
def test_gemini():
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents="Say Hello Synapse AI"
        )
        return {"response": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
class ChatRequest(BaseModel):
    question: str
    document_id: str | None = None

@app.post("/camera-analyze")
async def camera_analyze(
    file: UploadFile = File(...),
    language: str = "en"
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image"
        )

    image_data = await file.read()

    if len(image_data) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size must be below 10 MB"
        )

    language_instruction = (
        "Answer in simple Tamil."
        if language == "ta"
        else "Answer in simple English."
    )

    prompt = f"""
You are MIRA, a friendly AI visual assistant.

Analyze the image carefully.
Describe what you can see.
Explain diagrams, objects, or text when possible.
Do not guess information that is not visible.

{language_instruction}
Give a clear and helpful answer.
"""

    try:
        response = client.models.generate_content(
           model="gemini-3.5-flash-lite",
            contents=[
                prompt,
                types.Part.from_bytes(
                    data=image_data,
                    mime_type=file.content_type
                )
            ]
        )

        return {
            "answer": response.text or "I could not analyze this image."
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
@app.post("/chat")
def chat(request: ChatRequest):
    if client is None:
        raise HTTPException(status_code=500, detail="Gemini API key not configured")

    documents = load_documents()

    if not documents:
        raise HTTPException(status_code=400, detail="Please upload a PDF first")

    selected = documents[-1]

    pdf_path = UPLOAD_DIR / f"{selected['id']}.pdf"

    if not pdf_path.exists():
        raise HTTPException(status_code=404, detail="PDF file not found")

    reader = PdfReader(str(pdf_path))
    document_text = "\n".join(
        page.extract_text() or "" for page in reader.pages
    )

    prompt = f"""
    Answer using only this PDF content.
    If the answer is not available, say so clearly.

    PDF Content:
    {document_text[:80000]}

    Question: {request.question}
    """

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )
        return {"answer": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
