let mediaRecorder;
let audioChunks = [];

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const transcriptEl = document.getElementById("transcript");
const summaryEl = document.getElementById("summary");
const statusEl = document.getElementById("status");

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

    // -------- SUMMARIZE --------
    const summarizeRes = await fetch("/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    const summaryData = await summarizeRes.json();

    summaryEl.innerText =
  summaryData.summary ||
  summaryData.error ||
  "Could not generate summary.";


    statusEl.innerText = "✅ Done";
    startBtn.disabled = false;
    stopBtn.disabled = true;
  };
});
