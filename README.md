
# StudyBuddy AI - Your Personalized Learning Tutor

![image.png](image.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-blue?logo=tailwindcss)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-API-orange?logo=google)](https://ai.google.dev/)

**StudyBuddy AI** is a powerful, AI-driven web application designed to revolutionize how students and lifelong learners interact with educational content. It transforms generic study materials—such as textbook chapters, lecture notes, PDFs, and even YouTube videos—into a personalized, interactive, and effective learning experience.

**Repository:** [https://github.com/achuajays/StudyBuddy-AI.git](https://github.com/achuajays/StudyBuddy-AI.git)

 <!-- Placeholder: Replace with an actual screenshot of your app -->

---

## 🚀 Core Problem & Solution

**The Problem:** Students often struggle with one-size-fits-all learning materials. Textbooks can be dense, lecture notes unclear, and video tutorials too fast or too slow. The lack of personalization makes it difficult to grasp complex topics efficiently.

**The Solution:** StudyBuddy AI acts as a personal tutor. By uploading any study material, users receive a suite of custom-generated learning aids tailored to their specific **learning level** (Beginner, Intermediate, Advanced) and **learning style** (Visual, Audio, Quick-Learning).

---

## ✨ Key Features

-   **Multi-Format Input:**
    -   **Text:** Directly paste notes, articles, or any text.
    -   **PDF Upload:** Upload textbook pages or research papers with an instant first-page preview.
    -   **YouTube Link:** Automatically extracts a detailed transcript or summary from any educational YouTube video.
-   **Personalized Generation:**
    -   **Learning Levels:** Content complexity adjusts from simple analogies for beginners to technical details for advanced learners.
    -   **Learning Styles:** Summaries are formatted for visual learners (diagrammatic), audio learners (conversational), or quick learners (concise).
-   **Comprehensive Output Suite:**
    -   **Personalized Explanations:** Core concepts are broken down in easy-to-understand language.
    -   **Key Takeaways & Summaries:** Get the most critical points, styled to your preference.
    -   **Real-World Examples:** Two distinct, relatable examples to connect theory with practice.
    -   **Interactive Flashcards:** Test your knowledge with beautifully animated, flippable flashcards for key terms.
    -   **Practice Quiz:** An auto-generated quiz with a mix of multiple-choice and short-answer questions to assess your understanding.
-   **User Experience Focused:**
    -   **Transcript Preview:** Review the extracted YouTube transcript in a modal before generating aids.
    -   **Download as PDF:** Save a clean, printable version of the most important sections (Explanation, Takeaways, Examples) for offline study.
    -   **Responsive & Modern UI:** A sleek, intuitive interface built with Tailwind CSS that works on any device.

---

## 🛠️ Tech Stack

This project leverages a modern, powerful stack to deliver a seamless and intelligent user experience.

-   **Frontend:**
    -   **[React 19](https://react.dev/)**: For building the dynamic and interactive user interface.
    -   **[TypeScript](https://www.typescriptlang.org/)**: For robust, type-safe code.
    -   **[Tailwind CSS](https://tailwindcss.com/)**: For a utility-first, modern, and responsive design.
-   **AI & Services:**
    -   **[Google Gemini API](https://ai.google.dev/)**: The core AI engine.
        -   `gemini-2.5-pro`: For high-quality, structured JSON generation of the study aids.
        -   `gemini-2.5-flash` with Grounding: For fast and accurate YouTube transcript extraction.
-   **PDF Handling:**
    -   **[PDF.js](https://mozilla.github.io/pdf.js/)**: For parsing and extracting text from uploaded PDF files directly in the browser.
    -   **[jsPDF](https://github.com/parallax/jsPDF)** & **[html2canvas](https://html2canvas.hertzen.com/)**: For converting the generated HTML content into a downloadable PDF.

---

## ⚙️ Getting Started: Local Development

Follow these instructions to get a local copy up and running for development and testing purposes.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18.x or later recommended)
-   [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
-   A **Google Gemini API Key**. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/achuajays/StudyBuddy-AI.git
    cd StudyBuddy-AI
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    # or
    yarn install
    ```

3.  **Set up environment variables:**
    This project is configured to work within an environment (like Google's AI Studio) where `process.env.API_KEY` is automatically available. For local development, you may need to simulate this. Create a file named `index.html.local` in the root of the project and add the following script tag to inject your API key.

    **Note:** This is for local development only. **Do not commit your API key to Git.**

    ```html
    <!-- index.html.local -->
    <script>
      // This emulates the environment variable for local development
      window.process = {
        env: {
          API_KEY: 'YOUR_GEMINI_API_KEY_HERE'
        }
      };
    </script>
    ```

4.  **Run the development server:**
    You will need a local server to run the project. A simple way is to use `live-server` or Python's built-in server.
    
    If you have `live-server` installed (`npm install -g live-server`):
    ```sh
    live-server .
    ```

    Or using Python:
    ```sh
    # For Python 3
    python -m http.server
    ```
    Now, open your browser and navigate to the local address provided (e.g., `http://127.0.0.1:8080`).

---

## 📂 Project Structure

The codebase is organized into a clear and maintainable structure:

```
/
├── public/                # Static assets (if any)
├── src/
│   ├── components/        # Reusable React components
│   │   ├── Header.tsx
│   │   ├── InputForm.tsx  # Main form for user input
│   │   ├── OutputDisplay.tsx # Renders the generated study aids
│   │   ├── Flashcard.tsx
│   │   └── ...
│   ├── services/          # Modules for external interactions
│   │   ├── geminiService.ts # All logic for Gemini API calls
│   │   └── pdfService.ts    # Logic for PDF parsing and preview
│   ├── types/             # TypeScript type definitions
│   │   └── types.ts
│   ├── App.tsx            # Main application component, manages state
│   └── index.tsx          # Entry point of the React application
├── index.html             # Main HTML file, loads scripts and styles
├── metadata.json          # Application metadata
└── Readme.md              # You are here!
```

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 📧 Contact

Adarsh Ajay  - [GitHub](https://github.com/achuajays)

Project Link: [https://github.com/achuajays/StudyBuddy-AI.git](https://github.com/achuajays/StudyBuddy-AI.git)

