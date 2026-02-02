let mediaRecorder;
let audioChunks = [];

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const transcriptEl = document.getElementById("transcript");
const summaryEl = document.getElementById("summary");
const statusEl = document.getElementById("status");
const downloadTranscriptBtn = document.getElementById("downloadTranscriptBtn");
const downloadSummaryBtn = document.getElementById("downloadSummaryBtn");

// ---------------- START RECORDING ----------------
startBtn.addEventListener("click", async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  mediaRecorder = new MediaRecorder(stream);
  audioChunks = [];

  mediaRecorder.ondataavailable = (e) => {
    audioChunks.push(e.data);
  };

  mediaRecorder.start();
  statusEl.innerText = "🎙️ Recording...";
  startBtn.disabled = true;
  stopBtn.disabled = false;
});

// ---------------- STOP RECORDING ----------------
stopBtn.addEventListener("click", async () => {
  mediaRecorder.stop();
  statusEl.innerText = "⏳ Processing...";

  mediaRecorder.onstop = async () => {
    const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
    const formData = new FormData();
    formData.append("audio", audioBlob);

    // -------- TRANSCRIBE --------
    const transcribeRes = await fetch("/transcribe", {
      method: "POST",
      body: formData
    });

    const transcribeData = await transcribeRes.json();
    const text = transcribeData.text;

    transcriptEl.innerText = text || "No transcript";

    if (text) {
      downloadTranscriptBtn.disabled = false;
    }

    // -------- SUMMARIZE --------
    const summarizeRes = await fetch("/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    const summaryData = await summarizeRes.json();

    if (Array.isArray(summaryData.summary) && summaryData.summary.length > 0) {
      summaryEl.innerHTML = summaryData.summary
        .map(point => `• ${point}`)
        .join("<br>");

      downloadSummaryBtn.disabled = false;
    } else {
      summaryEl.innerText =
        summaryData.error || "Could not generate summary.";

      downloadSummaryBtn.disabled = true;
    }

    statusEl.innerText = "✅ Done!";
    startBtn.disabled = false;
    stopBtn.disabled = true;
  };
});

// ---------------- DOWNLOAD HELPERS ----------------
function downloadText(content, filename) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}

downloadTranscriptBtn.addEventListener("click", () => {
  downloadText(transcriptEl.innerText, "transcript.txt");
});

downloadSummaryBtn.addEventListener("click", () => {
  downloadText(summaryEl.innerText, "summary.txt");
});
