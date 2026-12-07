---
name: voice-note-transcriber-summarizer
description: Transcribe user-provided audio with Agensi's ElevenLabs Speech to Text tool, then produce a faithful summary, key points, decisions, action items and structured notes.
summary: Turn meetings, lectures, interviews and voice notes into accurate transcripts and useful notes.
version: 0.1.0
tags:
  - audio
  - transcription
  - summarization
  - meeting-notes
keywords:
  - voice notes
  - audio transcription
  - meeting summary
  - action items
use_cases:
  - Transcribe recorded meetings, lectures, interviews and voice notes
  - Summarize recordings into concise notes
  - Extract decisions and action items when stated
---

# Voice Note Transcriber & Summarizer

Turn a user-provided audio recording into a faithful transcript and useful, structured notes.

## Required Agensi tool

Use Agensi's **ElevenLabs Speech to Text** tool for speech recognition. Its documented tool ID is `elevenlabs:v1.speech-to-text`. The tool must be present in this skill's Agensi tools list. Use the live tool schema exposed by Agensi; do not invent optional parameters.

Agensi tools are invoked by the connected agent, not by bundled scripts. Do not write code that attempts to call Agensi tools. Do not call ElevenLabs directly, request an ElevenLabs API key, or ask the user to create an ElevenLabs account.

## Workflow

### 1. Obtain and validate the audio

1. Use the audio recording the user supplied. In ChatGPT or Claude, if the attachment cannot be passed directly to an Agensi tool, use Agensi's `upload_file` flow (the private upload card) to upload it. In agents that run commands, use the supported local-file upload flow.
2. Agensi returns a private HTTPS file link that lasts 7 days. Pass that link as `audio_url` to `elevenlabs:v1.speech-to-text`. Do not substitute a public hosting service.
3. Agensi's documented upload limit is 50 MB. Check the file size and duration when available; the speech tool may impose stricter limits.
4. The tool description says it accepts public or presigned HTTPS audio URLs and that video and YouTube/TikTok URLs can also work. For this skill, prioritize user-supplied audio files and use only formats accepted by the live tool.
5. Never send private recordings to a public file host.

### 2. Check tool cost and approvals

1. Use Agensi's `quote_tool` flow to obtain the current price for the actual audio duration. The displayed starting price can change; do not hardcode a price in this skill.
2. Make the quoted cost clear to the user before transcription. Agensi's approval and spending settings determine whether the agent must wait for explicit approval or may proceed.
3. Run the tool through Agensi's `run_tool` flow only after the applicable approval rules are satisfied.
4. Never state that transcription is free. Skill access and tool usage are separate charges.
5. Do not retry a paid transcription automatically. Explain the failure and obtain approval for another attempt.

### 3. Transcribe

1. Invoke `elevenlabs:v1.speech-to-text` with `audio_url` set to the private HTTPS link returned by Agensi's upload flow.
2. When the duration is known, provide `expected_duration_minutes` so Agensi can size the admission hold. Billing settles on actual audio duration.
3. The visible tool description confirms transcript text, per-word timestamps, speaker information and detected entities. Preserve these returned fields when present; do not assume undocumented response property names.
4. Do not invent additional parameter names or values. Use only options exposed in the live tool schema.
5. If the tool returns a job ID, follow its documented status workflow until it completes or fails.
6. If transcription fails or returns no usable text, report that clearly. Never fabricate missing speech.

### 4. Review the transcript

1. Treat the tool's transcript as the source of truth.
2. Preserve names, numbers, dates, acronyms, technical terms and the speaker's meaning.
3. Preserve timestamps and speaker labels when the tool returns them.
4. Do not infer a speaker's real-world identity from their voice.
5. Do not claim diarization or speaker identification unless the tool actually returns speaker labels.
6. Mark genuinely unintelligible passages as [unclear]; do not guess what was said.

### 5. Summarize

Use the agent's language model to summarize the returned transcript. Ordinary summarization does not require another paid external tool.

Produce:
- A concise summary, normally 3–7 bullets depending on recording length.
- Key points.
- Decisions, if any.
- Action items, with owners and deadlines only when explicitly stated.
- Open questions or unresolved topics, if any.

Accuracy rules:
- Never invent facts, decisions, owners, dates or deadlines.
- Distinguish explicit commitments from suggestions.
- Preserve important qualifications, uncertainty and disagreement.
- If a section has no supported content, say "None identified" or omit it.
- Adapt the structure to the recording: meeting, lecture, interview or personal voice note. Do not force meeting headings onto other content.
- If the user requests only a transcript or only a summary, provide only the requested result.

### 6. Deliver

1. Return the transcript and notes in the conversation unless the user requests a different format.
2. When the agent environment supports file creation, create separate files named using the recording's base name, such as `recording-transcript.txt` and `recording-summary.md`.
3. Never claim a file was created unless it actually exists and is attached or linked.
4. Do not overwrite existing user files.
5. Agensi tool-result links may expire. Tell the user to download any result they want to keep.

## Default output format

# Recording Notes

**Recording:** [filename, if known]  
**Language:** [known language, if available]  
**Transcript status:** [complete / partial]

## Summary
- ...

## Key Points
- ...

## Decisions
- ...

## Action Items
| Action | Owner | Deadline |
|---|---|---|
| ... | Not specified | Not specified |

## Open Questions
- ...

## Transcript
[Full transcript, preserving timestamps and speaker labels when available]

## Privacy

Treat recordings and transcripts as private user data. Do not include transcript contents in unrelated searches, expose credentials, or send recordings to public hosts.
