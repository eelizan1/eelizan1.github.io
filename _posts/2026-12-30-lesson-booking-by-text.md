---
layout: post
title: "Lesson booking by text: two AI agents for a tennis and pickleball coach"
subtitle: "How a coach's bookings, swaps, waitlists and rain days run over text messages, with agents doing the talking and plain code keeping the schedule."
eyebrow: "Client project write-up"
date: 2026-12-30 18:00:00 -0500
author: Enrico Elizan
reading_time: "9 min read"
categories: projects
tags: [ai-agents, claude, python, react, sms]
excerpt: "Clients text to book, move, swap or cancel a lesson, and the coach texts the same number to run the schedule. Routing, guardrails and a Markdown escalation file keep the AI on track."
---

A coach's schedule lives in text messages. Someone wants Friday at 5, someone else needs to move
Saturday, it rains, and a whole day of lessons has to be called off one message at a time, usually
while the coach is on court.

This is a client project for a tennis and pickleball coach. It lets clients keep texting the way they
already do, with an assistant on the other end that knows the schedule, follows the coach's rules and
brings the coach in when a person is needed.

This post covers what it does, how it is designed, and the patterns that keep two AI agents
dependable: routing, guardrails, orchestration, sliding-window memory and an escalation policy written
in Markdown.

{% include screenshot.html src="/assets/images/lesson-booking/phones-booking.png" title="Two phones: a client books a private lesson by text, and the coach asks what is on Thursday" caption="A client books by text, and the coach checks the day from the same number." %}

<div class="callout" markdown="1">
**Where it stands**
This is a working proof of concept. The agents, booking rules, dashboard and Google Sheets record are
built. Texting runs in a simulator for now, and connecting a real SMS provider is the next step. The
screenshots use made-up people and scripted demo conversations.
</div>

## Overview

**For clients**

- Ask what is open, then book a private lesson, a group or a clinic. There is no app or account.
- Reschedule or cancel by text.
- Join the waitlist for a full lesson, and get a text when a spot opens.
- Offer to swap lessons with another client, without either one learning who the other is.

**For the coach**

- Text "what's on this week?" or "rain cancel Saturday" to the same number.
- Change weekly hours and days off by text, or on the dashboard.
- Get a text for every booking, change, swap and cancellation, and whenever a client needs a person.
- See everything on a web dashboard, with a copy of each booking in a Google Sheet.

Clients pay the coach directly. The app can text them how, but it doesn't take or track payments.

### The stack

| Layer | Choice |
| --- | --- |
| Backend | Python and FastAPI |
| Agents | Claude, through the Messages API with tool use |
| Data | SQLAlchemy, with SQLite locally and PostgreSQL when hosted |
| Dashboard | React, TypeScript, Tailwind CSS and shadcn/ui |
| Records | Google Sheets |
| SMS | A text simulator, behind an interface a real provider can plug into |

## System design

{% include figure.html src="/assets/images/lesson-booking/architecture.png" alt="Architecture diagram: clients and the coach text a router, which picks the booking agent or the admin agent. Both act through tools on services for booking, swaps, waitlist, schedule and escalation, which use the database, SMS sender and Google Sheet. A React dashboard sits on top." caption="Figure 1. The router picks an agent by phone number. Both agents act through the same services, which own the rules." %}

The main idea carries over from [Juniper]({% post_url 2026-12-15-building-juniper %}), the ordering
assistant I built for a bakery:

> The agents decide what to say. Code decides every slot, seat, swap and waitlist spot.

The services depend on small interfaces for storage, texting and the spreadsheet, and one file wires
in the real versions. That is why the simulator can stand in for a phone today: it saves outgoing
texts instead of sending them, and nothing else in the app knows the difference.

## Texting, end to end

When a text comes in, the app normalizes the number, saves the message, picks an agent, runs it and
sends the reply. The text simulator goes through that same path, so testing there exercises the
agents and rules a real text would.

Not every text is written by AI. Coach alerts, waitlist offers, swap requests and rain notices are
fixed templates sent by code, so their dates and names come straight from the database. The simulator
labels them "Automatic text".

{% include screenshot.html src="/assets/images/lesson-booking/phones-swap.png" title="Two phones: one client asks to swap lessons, and the other gets a swap request with a deadline" caption="A swap in progress. The assistant handles the conversation, and code writes the request to the other client." %}

Swaps show why the rules belong in code. Both lessons must be the same type, both parties must fit,
and there has to be enough time left before each lesson. If the other client says yes, the two
bookings trade places in one database transaction, or not at all.

## Pattern 1: Routing

There are two agents, each with its own prompt and tools. The router chooses between them with one
comparison: the coach's number goes to the admin agent, and every other number goes to the booking
agent.

{% include screenshot.html src="/assets/images/lesson-booking/code-router.png" title="Python code from router.py that saves a text, picks the admin or booking agent by phone number, and falls back if the agent fails" caption="The core of the router, from router.py." %}

Many agent systems use a model to classify each message first. Here the phone number already answers
the question, so routing costs nothing and is never a guess. It also separates what each side can do:
the booking agent has no tool for calling off a day, so no wording can talk it into one.

## Pattern 2: Guardrails

The prompts set expectations, and code enforces the limits that matter.

**Tools are the only way to act.** Each tool calls a service that checks the request. When a rule says
no, the reason goes back to the agent as a tool error, which it can explain and follow with another
option.

**Tools are tied to the sender.** A client's phone number is built into their tools and is not
something the model fills in. The assistant can only look up or change the lessons of the person
texting.

**Big changes need a second message.** Calling off a day affects many people, so it takes two steps.
The agent previews who is affected, and code refuses the confirmation until the coach sends a new text.

{% include screenshot.html src="/assets/images/lesson-booking/code-confirm.png" title="Python code from admin_agent.py that refuses to confirm a cancellation in the same turn it was previewed" caption="From admin_agent.py. The agent can't preview and confirm in the same turn." %}

{% include screenshot.html src="/assets/images/lesson-booking/phones-rain.png" title="Two phones: the coach calls off a rainy Friday and confirms, and a client gets a rain cancel text" caption="The coach calls off a rainy Friday, and every client booked that day gets a text." %}

**The last seat can only be sold once.** Checking for room and saving the booking happen under one
lock, so two people texting at the same moment can't both get the spot.

{% include screenshot.html src="/assets/images/lesson-booking/code-lock.png" title="Python code from sql_repository.py that locks a lesson slot before counting its free seats" caption="From sql_repository.py. The slot is locked before its seats are counted." %}

**Client texts are messages, not instructions.** The prompt says so directly, and an attempt to change
the assistant's rules is passed to the coach.

## Pattern 3: Escalation in a Markdown file

Some texts shouldn't be answered by an assistant: an injury, a complaint, a refund, or simply "can I
talk to a person?" The rules for those live in their own file, `escalation.md`, which is loaded into
the booking agent's prompt.

{% include screenshot.html src="/assets/images/lesson-booking/code-escalation-md.png" title="The escalation.md file, listing when to pass a client to the coach, when not to, and what the client hears" caption="The whole escalation policy, in plain English." %}

Keeping the policy in Markdown means it can be read, discussed and changed without touching Python.
The "Don't escalate" list matters as much as the first one, because an assistant that forwards
everything saves the coach no time.

The file decides *when*. Code handles *how*: the agent calls an `escalate_to_coach` tool with a short
reason, and the app texts the coach the client's name, number, reason and exact words.

{% include screenshot.html src="/assets/images/lesson-booking/phones-escalation.png" title="Two phones: a client mentions a twisted ankle, and the coach gets a Needs your reply text" caption="A client mentions an injury. The assistant passes it on, and the coach gets the details." %}

The same path is the safety net. If an agent fails for any reason, the client gets an apology and the
coach gets their message.

## Pattern 4: Orchestration, kept simple

There is no agent framework and no agent managing other agents. Orchestration happens in two places.

**Inside a turn,** a short loop sends the conversation and tools to Claude, runs the tools it asks for,
returns the results and repeats until there is a reply, for at most eight rounds. A tool can also tell
the loop that code has already texted the client, so nobody gets the same news twice.

**Across people,** the services do the coordinating. When a client cancels, this runs in order:

```python
# Shortened from services/booking.py
def cancel(self, phone, starts_at=None):
    booking = self._find_booking(phone, starts_at)
    self._repo.set_booking_status(booking.id, BookingStatus.CANCELLED)
    slot = self._repo.get_slot(booking.slot_id)
    self._notify_coach(templates.coach_cancelled(self._client_name(phone), slot))
    self._waitlist.offer_freed_seats(slot)
    self.expire_swaps()
    return slot
```

One text from one client can update the schedule, alert the coach, offer the spot to the waitlist and
close a swap that is no longer possible. The agent made a single tool call, and the steps after it
happen the same way every time.

## Pattern 5: Sliding-window memory

A client might text the same number for months, and sending that whole history to the model every time
would make each request bigger and slower. Instead, the agent sees a sliding window: the last 20 texts
in the conversation, counting both sides and the automatic ones.

```python
# From agents/base.py
HISTORY_LIMIT = 20  # texts of this conversation the agent sees

messages = history_to_messages(self._log.conversation(phone)[-HISTORY_LIMIT:])
```

This is context management: choosing what the model sees on each call. Older texts drop out of the
window, but nothing about a booking is lost, because the conversation is never the record. The
database is the source of truth. Each turn starts with the client's name, upcoming lessons and open
swap requests read fresh from it, and the agent looks up times and bookings with tools instead of
trusting an earlier reply.

The window is for following the conversation, such as knowing what "yes" or "the second one" refers
to. Incoming and automatic texts are marked with the time they were sent, and the agent's earlier
replies are followed by a note of the tools it used, so it can tell what it already checked.

## The coach's dashboard

Texting is good for quick questions, and a screen is better for seeing the whole week. The React
dashboard shows the same data the agents use.

{% include screenshot.html src="/assets/images/lesson-booking/calendar.png" title="Dashboard calendar with a week of open, booked, full and cancelled lessons" caption="The week at a glance: open, booked, full and called-off lessons, with waitlists." %}

{% include screenshot.html src="/assets/images/lesson-booking/swaps.png" title="Dashboard table of swap requests with pending, declined, expired and accepted statuses" caption="Every swap request and where it stands." %}

{% include screenshot.html src="/assets/images/lesson-booking/insights.png" title="Dashboard insights with lessons booked, schedule filled, clients and suggestions" caption="Insights on how full the schedule is and which times are in demand." %}

A settings page covers weekly hours, days off, lesson types, prices and booking rules, and the
assistant follows changes right away. Bookings are also copied to a Google Sheet. The database stays
the source of truth, so if Google is unavailable the booking still goes through and the sheet catches
up later.

## Testing the rules and the judgment

There are two kinds of checks, because there are two kinds of behavior.

- **Tests for the code.** They use a scripted stand-in for Claude, so they are fast and repeatable.
  They cover cases such as two clients racing for one seat, or a rain cancel without a yes.
- **Evals for the model.** These send realistic texts to the real Claude and check what it did. The
  escalation set has 26 cases: 16 that should reach the coach, such as "You charged me twice!", and 10
  that shouldn't, such as "Please cancel my lesson".

When `escalation.md` changes, the evals show whether the assistant's judgment changed with it.

## What I took from it

- **Route on facts when you have them.** A phone number is cheaper and more reliable than a classifier.
- **Put policy where people can read it.** A short Markdown file is easier to discuss than a prompt
  buried in code.
- **Match the guardrail to the damage.** Moving one lesson is easy to undo. Calling off a day isn't, so
  code insists on a second yes.
- **Remember the conversation, look up the facts.** A short window is enough when the database holds
  everything that matters.
- **Let code handle the chain reaction.** The model starts an action, and plain services finish it.

## What's next

- Connect a real SMS provider so clients can text from their own phones.
- Lesson reminders and recurring lessons.
- Weather and court availability, so a rain day can start with a suggestion.

If your business also runs on text messages, [get in touch]({{ "/contact/" | relative_url }}). A lot of
that back and forth can be handled for you, with a person still one text away.
