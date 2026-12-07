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

Use Agensi's **ElevenLabs Speech to Text** tool for speech recognition. The tool must be present in this skill's Agensi tools list. Use its live tool schema and exact tool ID/name as exposed by Agensi.

Agensi tools are invoked by the connected agent, not by bundled scripts. Do not write code that attempts to call Agensi tools. Do not call ElevenLabs directly, request an ElevenLabs API key, or ask the user to create an ElevenLabs account.

## Workflow

### 1. Obtain and validate the audio

1. Use the audio recording the user supplied.
2. If the agent cannot pass the attachment directly to the speech tool, upload it using Agensi's private file-upload flow, then pass the returned file reference or URL in the exact parameter required by the live tool schema.
3. Never send private recordings to a public file host.
4. Check the file format, size and duration when available. Agensi's documented private upload limit is 50 MB; the speech tool may impose stricter limits.
5. Accept only formats supported by the selected tool. Do not assume a format is supported without checking the live tool description.

### 2. Check tool cost and approvals

1. Before each paid transcription, inspect the current tool price for the actual request using Agensi's quote flow.
2. Show the user the quoted price before execution.
3. Respect the buyer's Agensi approval and spending settings. If confirmation is required, wait for it before running the tool.
4. Never state that transcription is free. Skill access and tool usage are separate charges.
5. Do not retry a paid transcription automatically. Explain the failure and obtain approval for another attempt.

### 3. Transcribe

1. Invoke **ElevenLabs Speech to Text** with the supplied recording.
2. Map the audio to the exact file parameter in the current tool schema. Do not invent parameter names or values.
3. Use the documented general-purpose default model unless the user requests another supported option.
4. Pass a language hint only when the tool supports it and the language is known or specified by the user.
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
