import os
import time
import requests
from dotenv import load_dotenv
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

# ------------------ LOAD ENV ------------------

load_dotenv()

ASSEMBLY_API_KEY = os.getenv("ASSEMBLYAI_API_KEY")

if not ASSEMBLY_API_KEY:
    raise ValueError("ASSEMBLYAI_API_KEY not found in .env")

# ------------------ APP SETUP ------------------

app = Flask(__name__)
CORS(app)

# ------------------ HOME ------------------

@app.route("/")
def home():
    return render_template("index.html")

# ------------------ TRANSCRIPTION (AssemblyAI) ------------------

@app.route("/transcribe", methods=["POST"])
def transcribe_audio():
    try:
        audio_file = request.files["audio"]
        print("🎙️ Audio received")

        # Upload audio
        upload_response = requests.post(
            "https://api.assemblyai.com/v2/upload",
            headers={"authorization": ASSEMBLY_API_KEY},
            data=audio_file
        )
        upload_response.raise_for_status()
        audio_url = upload_response.json()["upload_url"]

        # Request transcription
        transcript_response = requests.post(
            "https://api.assemblyai.com/v2/transcript",
            headers={
                "authorization": ASSEMBLY_API_KEY,
                "content-type": "application/json"
            },
            json={"audio_url": audio_url}
        )
        transcript_response.raise_for_status()
        transcript_id = transcript_response.json()["id"]

        # Poll for transcription result
        while True:
            polling_response = requests.get(
                f"https://api.assemblyai.com/v2/transcript/{transcript_id}",
                headers={"authorization": ASSEMBLY_API_KEY}
            )
            polling_response.raise_for_status()
            result = polling_response.json()

            status = result["status"]
            print("📝 Transcription status:", status)

            if status == "completed":
                return jsonify({"text": result["text"]})

            if status == "error":
                return jsonify({"text": "Transcription failed."})

            time.sleep(2)

    except Exception as e:
        print("❌ Transcription Error:", e)
        return jsonify({"text": "Error during transcription."})

# ------------------ SUMMARIZATION (Hugging Face - FREE) ------------------

from sumy.parsers.plaintext import PlaintextParser
from sumy.nlp.tokenizers import Tokenizer
from sumy.summarizers.lsa import LsaSummarizer
from nltk.tokenize import sent_tokenize




@app.route("/summarize", methods=["POST"])
def summarize_text():
    try:
        data = request.get_json()
        print("📥 Summarize request:", data)

        text = data.get("text") if data else None

        if not text or not text.strip():
            return jsonify({
                "summary": "",
                "error": "No text provided for summarization"
            }), 400
        sentences = sent_tokenize(text)
        num_sentences = len(sentences)
        if num_sentences < 5:
            summary_len = 1
        elif num_sentences < 10:
            summary_len = 2
        elif num_sentences < 20:
            summary_len = 3
        else:
            summary_len = 5

        parser = PlaintextParser.from_string(text, Tokenizer("english"))
        summarizer = LsaSummarizer()

        summary_sentences = summarizer(parser.document, summary_len)
        summary = [str(sentence) for sentence in summary_sentences]


        if not summary or len(summary) == 0:
            return jsonify({
                "summary": [],
                "error": "Summarizer returned empty output"
        })

        return jsonify({
            "summary": summary
        })

    except Exception as e:
        print("❌ Summarization Error:", str(e))
        return jsonify({
            "summary": "",
            "error": str(e)
        }), 500



# ------------------ RUN ------------------

if __name__ == "__main__":
    print("🚀 Starting Flask server (FREE version)...")
    app.run(debug=True)
