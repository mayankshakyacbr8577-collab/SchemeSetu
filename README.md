# 🌿 SchemeSetu
### AI-Powered Government Scheme Recommendation System using RAG

SchemeSetu is an intelligent web-based platform designed to help citizens discover relevant Indian government welfare schemes based on their personal, financial, and household information.

The platform provides two ways to find schemes:
- **Manual Profile Entry:** Users enter their details through an interactive form.
- **PDF-Based Profile Extraction:** Users upload a PDF document, and the system extracts relevant information to generate scheme recommendations.

Our goal is to make government welfare schemes easier to discover, understand, and access.

---

## ✨ Key Features

- 👤 **Personalized Recommendations:** Suggests relevant government schemes based on user profiles.
- 📝 **Manual Profile Analysis:** Collects information such as age, gender, state, occupation, income, and category.
- 📄 **PDF Upload:** Extracts profile information from uploaded PDF documents.
- 🤖 **AI-Powered Analysis:** Uses Gemini LLM to analyze user information and scheme eligibility criteria.
- 🔍 **RAG-Based Processing:** Uses extracted document content and stored scheme information to support relevant responses.
- 📊 **Eligibility Assessment:** Provides preliminary eligibility assessments, reasons, and missing information.
- 🏛️ **Official Scheme Links:** Helps users access official government scheme websites.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Java, Spring Boot |
| Database | MySQL |
| AI Integration | Gemini API |
| PDF Processing | Apache PDFBox |
| ORM | Spring Data JPA, Hibernate |
| API Communication | REST APIs |
| Development Tools | Eclipse, VS Code, Postman, XAMPP |

---

## 🏗️ System Architecture

```text
              USER
                |
                v
       REACT FRONTEND
          (Vite)
                |
                v
       SPRING BOOT BACKEND
                |
       +--------+---------+
       |                  |
       v                  v
  MANUAL PROFILE       PDF UPLOAD
       |                  |
       |                  v
       |             PDF EXTRACTION
       |                  |
       |                  v
       |             TEXT CHUNKING
       |                  |
       +--------+---------+
                |
                v
       PROFILE PROCESSING
                |
                v
        GEMINI AI ANALYSIS
                |
                v
      ELIGIBILITY ASSESSMENT
                |
          +-----+------+
          |            |
          v            v
       MYSQL       SCHEME DATA
          |            |
          +-----+------+
                |
                v
      RECOMMENDATION RESULTS
                |
                v
          REACT FRONTEND
                |
                v
              USER
```

---

## 🔄 Application Workflow

### 1. Manual Profile Workflow
1. User opens the SchemeSetu application.
2. Selects the Manual Entry option.
3. Enters personal and household details.
4. Frontend sends the profile to the Spring Boot REST API.
5. Backend processes the profile and evaluates available schemes.
6. Relevant recommendations are returned to the frontend.

### 2. PDF Upload Workflow
1. User uploads a PDF document.
2. Backend extracts text using Apache PDFBox.
3. Extracted content is divided into smaller chunks.
4. Document chunks are stored in MySQL.
5. AI-based profile extraction identifies relevant user information.
6. Eligibility analysis evaluates the available government schemes.
7. Results are displayed with reasons and additional information requirements.

---

## 🧠 RAG Architecture

SchemeSetu follows a Retrieval-Augmented Generation (RAG)-oriented processing approach.

**Main Components:**

1. **Document Ingestion:** Accepts PDF documents from users.
2. **Text Extraction:** Extracts readable text using PDFBox.
3. **Text Chunking:** Divides extracted content into smaller manageable sections.
4. **Document Storage:** Stores document chunks in MySQL.
5. **Information Retrieval:** Retrieves relevant stored document content.
6. **LLM Processing:** Uses Gemini to extract profile information and analyze scheme-related requirements.
7. **Response Generation:** Generates recommendations with explanations and missing information.

*Note: The current implementation uses document chunk storage and retrieval. A dedicated embedding-based vector database is not currently part of the implementation.*

---

## 🗄️ Database Structure

The application currently uses MySQL.

### Main Tables

**1. Government_Scheme**
- id
- scheme_name
- description
- eligibility
- benefits
- official_website

**2. Document_Chunks**
- Stores extracted PDF text in smaller chunks.
- Maintains document-related information for retrieval and processing.

---

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/recommendations/form` | Analyze manually entered profile |
| POST | `/api/recommendations/analyze` | Analyze uploaded PDF |
| GET | `/api/schemes` | Retrieve available schemes |
| GET | `/api/documents/chunks` | Retrieve stored document chunks |

Backend base URL:

`http://localhost:8080`

Frontend development URL:

`http://localhost:5173`

---

## ⚙️ Installation & Setup

### Prerequisites
- Java 25 (LTS)
- Node.js and npm
- MySQL / XAMPP
- Git
- Google Gemini API key (free at https://aistudio.google.com/apikey)

### 1. Clone the Repository

```bash
git clone https://github.com/mayankshakyacbr8577-collab/SchemeSetu.git
cd SchemeSetu
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Configure your local database connection and Gemini API key in your local Spring Boot configuration.

Run the application using:

```bash
./mvnw spring-boot:run
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

Backend runs on:

`http://localhost:8080`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open:

`http://localhost:5173`

---

## 🔐 Security Notes

- Never upload API keys or database passwords to GitHub.
- Keep sensitive configuration in local environment settings.
- Validate uploaded PDF files.
- Do not treat AI-generated eligibility assessments as official government approval.

---

## 🚀 Future Enhancements

- Integration with official government scheme APIs.
- Multilingual support for Indian citizens.
- Advanced semantic search using vector embeddings.
- Improved document understanding and OCR.
- User authentication and profile management.
- Direct application guidance and scheme tracking.
- More accurate eligibility verification through official sources.

---

## 👩‍💻 Project Information

**Project Name:** SchemeSetu  
**Domain:** Artificial Intelligence | Government Services | RAG  
**Architecture:** React + Spring Boot + MySQL  
**AI Integration:** Gemini LLM

### GitHub Repository

https://github.com/mayankshakyacbr8577-collab/SchemeSetu

---

*SchemeSetu — Bridging Citizens with Government Welfare Schemes.*
