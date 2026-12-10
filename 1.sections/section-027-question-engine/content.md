# Section 027: Question Engine (Clarifying Questions)

> **Audience: blueprint authors, DevOps teams, and infrastructure engineers.** This
> section covers `dap-bpa questions ask` and `dap-bpa questions update`: a
> question session that asks clarifying questions about what you want to build and
> records your answers and the assumptions behind them.

---

## Overview

The question engine runs in the Blueprint Assist backend. `dap-bpa questions ask`
creates a session for your intent, and the backend returns a set of clarifying
questions, each with a category, a rationale, some quick answers, and a
recommended default. You answer them in the terminal; the CLI sends each answer
back to the session and ends by printing a session summary and the assumptions
recorded.

There are two commands:

| Command | What it does |
| --- | --- |
| `dap-bpa questions ask [--intent <intent>]` | Create a session and answer its questions |
| `dap-bpa questions update <session-id> --answers <json>` | Send answers to an existing session |

The CLI does not generate a blueprint or a refined prompt from the session. Write
the blueprint with your IDE agent (the `dap` skill), and give it your intent and
the answers you chose.

### Before You Start

- **Network access** to the Blueprint Assist backend. Without it, `questions ask`
  fails with exit `1`:

  ```json
  {
    "error": "Failed to create session: Unable to connect. Is the computer able to access the url?"
  }
  ```

- **Accepted ISG Boot Terms** (v0.34.0+). If they are not accepted, the command
  fails with exit `1` and `The ISG Boot Terms (version revision-18-March-2025) are
  not accepted. ...`. Read them with `dap-bpa legal`; accepting them is your
  decision.
- **A terminal** to answer the questions yourself. Without one, the CLI applies the
  recommended default to every question.
- `--dry-run` has no effect on these commands: they always perform the real
  action.

---

## Quick Start

### Start a Session

```bash
dap-bpa questions ask --intent "Deploy Kubernetes on AWS"
```

`--intent` is optional; without it the session is created for
`General blueprint authoring`. The CLI prints the session id, then one block per
question. The questions themselves come from the backend; this is the shape of
the output:

```text
Starting question session for intent: Deploy Kubernetes on AWS...
Session created with ID: <session-id>

Question 1 of <n> (<used> of <cap> used)
─────────────────────────────
[<category>] <question text>
Rationale: <why the question matters>

Answers:
  1) <quick answer>
  2) <quick answer>
  3) Use recommended default: "<recommended default>"
  4) Type custom answer

Your choice:
```

### Answer the Questions

At `Your choice:`:

- Type the number of a quick answer.
- Press Enter, or type the "Use recommended default" number, to take the
  recommended default.
- Type the "Type custom answer" number, then your answer at `Custom answer:`.
- Anything else you type is taken as your answer as is.

Each answer is sent to the session before the next question is shown.

### Read the Summary

When every question is answered, the CLI prints:

```text
All questions answered.

Session summary
─────────────────────────────
Session ID: <session-id>
Origin: cli
Slots used: <used> of <cap>
Questions answered: <answered> of <n>

Assumptions recorded:
  - [<category>] <assumption> (impact: <impact>)
```

Keep the session id if you want to send more answers later with
`questions update`.

### Without a Terminal

In CI, a pipe, or an agent tool, `questions ask` cannot prompt. It prints
`No TTY detected — applying recommended defaults for all questions.`, answers
every question with its recommended default, and prints the assumptions and the
session summary.

---

## Command Reference

### `questions ask`

```bash
dap-bpa questions ask [--intent <intent>]
```

| Flag | Description |
| --- | --- |
| `--intent <intent>` | The intent or goal behind the session (optional; default `General blueprint authoring`) |

### `questions update`

```bash
dap-bpa questions update <session-id> --answers '[{"question_id":"<question-id>","value":"<answer>"}]'
```

| Argument / flag | Description |
| --- | --- |
| `<session-id>` | Required. The session id printed by `questions ask` |
| `--answers <json>` | Required. A non-empty JSON array of `{question_id, value}` objects |

It prints `Updating session <session-id>...`, then `Session updated successfully.`
and the session summary. The terminal output of `questions ask` shows question
numbers, not question ids, so `questions update` is mainly for tools that drive a
session and read its question ids.

Errors exit `1` with `Failed to update session: <reason>`, for example:

- `session-id is required`
- `--answers option is required, e.g. --answers '[{"question_id":"q1","value":"..."}]'`
- `--answers must be valid JSON: ...`
- `--answers must be a non-empty JSON array of {question_id, value} objects`
- `each answer must include a question_id and a value`

---

## Best Practices

### 1. Start Specific, Not Minimal

A specific intent gets more relevant questions:

```bash
# Better: Includes context
dap-bpa questions ask --intent "Deploy a 3-node Kubernetes cluster on vSphere for a web application with a PostgreSQL database"

# Less helpful: Too vague
dap-bpa questions ask --intent "Kubernetes"
```

### 2. Read the Rationale and the Default

Each question explains why it matters (`Rationale:`), and the recommended default
is what the session assumes if you do not answer. Take the default only when it is
right for you; use a custom answer when none of the quick answers fit.

### 3. Check the Assumptions

The `Assumptions recorded:` list shows what the session assumed and the impact of
each assumption. Correct any that are wrong in what you tell your agent when you
author the blueprint.

### 4. Answer in a Terminal

Run `questions ask` in an interactive terminal when you want to make the choices
yourself. Without a terminal every question gets its recommended default.

---

## Troubleshooting

### `Failed to create session: Unable to connect ...`

**Cause**: the backend cannot be reached (no network, proxy, or VPN).

**Solution**: check your network and proxy settings, then run `dap-bpa status` to
see which profile and endpoints are in use.

### `The ISG Boot Terms ... are not accepted`

**Cause**: the terms have not been accepted on this machine.

**Solution**: read them with `dap-bpa legal`, then accept with
`dap-bpa legal --accept` (or `TERMS_VERSION_ACCEPT=<version>` for one run) if you
agree.

### Every Question Got the Default

**Cause**: the command ran without a terminal (`No TTY detected`).

**Solution**: run it in an interactive terminal.

---

## Next Steps

1. **Try a session**:
   `dap-bpa questions ask --intent "Your infrastructure goal"`
2. **Note the session id and assumptions** from the summary
3. **Author the blueprint** with your IDE agent (the `dap` skill), using your
   intent, answers, and corrected assumptions
4. **Check it**: `dap-bpa blueprint lint --file <path>` and
   `dap-bpa blueprint validate-all --file <path>`
