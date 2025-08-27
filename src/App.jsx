import React, { useState } from "react";
import "./index.css";
import va from "./assets/ai.png";
import { GoogleGenerativeAI } from "@google/generative-ai";

const App = () => {
  const [response, setResponse] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [text, setText] = useState("");

  // ✅ Initialize Gemini
  const genAI = new GoogleGenerativeAI(
    "AIzaSyCWiSf5ZUP6VvFshclEwUiqZycCxSg3g2o"
  );
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const StartListening = () => {
    if (
      !("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
    ) {
      const message = "Your Browser does not support Speech Recognition";
      setResponse(message);
      alert(message);
      return;
    }

    const Recognition = new (window.SpeechRecognition ||
      window.webkitSpeechRecognition)();
    Recognition.lang = "en-US";
    Recognition.continuous = false;
    Recognition.interimResults = false;

    Recognition.onstart = () => {
      console.log("🎤 Listening...");
      setIsListening(true);
    };
    Recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      console.log("✅ You said:", transcript);
      setText(transcript);

      // 🔥 Check custom rule first
      if (transcript.toLowerCase().includes("who created you")) {
        const customAnswer = "I was created by Krishna.";
        setResponse(customAnswer);
        SpeakBack(customAnswer);
        return;
      }

      // 🔥 Otherwise, Call Gemini API
      try {
        const result = await model.generateContent(transcript);
        const answer = result.response.text();

        console.log("🤖 Oriana:", answer);
        setResponse(answer);

        SpeakBack(answer);
      } catch (error) {
        console.error("❌ Gemini API Error:", error);
        setResponse("Error connecting to AI model.");
      }
    };

    Recognition.onerror = (event) => {
      console.error("❌ Error:", event.error);
      setResponse("Error: " + event.error);
    };

    Recognition.onend = () => {
      console.log("🛑 Listening ended.");
      setIsListening(false);
    };

    Recognition.start();
  };

  // ✅ Oriana speaks
  const SpeakBack = (message) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = "en-US";
      utterance.rate = 1;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="main">
      <img src={va} alt="AI Assistant" id="Shifra" />
      <span>I’m Oriana, Your Advanced AI Virtual Assistant</span>
      <button onClick={StartListening}>
        {isListening ? "Listening..." : "Start Listening"}
      </button>

      <div>
        <h2>Recognition Speech:</h2>
        <p>{text}</p>
        <h4>Oriana’s Response:</h4>
        <p>{response}</p>
      </div>
    </div>
  );
};

export default App;
