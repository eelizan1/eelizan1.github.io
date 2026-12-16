---
layout: post
title: "Building Juniper: a text-based ordering assistant for a small bakery"
date: 2026-12-15 22:00:00 -0500
categories: projects
tags: [juniper, python, sms]
---

Juniper is an app for a small sourdough business. Customers and the baker both
text a single phone number, and AI agents take care of orders behind the scenes.
The baker also gets a simple web app for insights.

## Why text based

Most customers already text to order. Keeping everything in SMS means nobody
has to install anything.

## The MVP

- Python backend with a Streamlit demo
- SQLite for now, ready to move to Postgres
- SMS and email stubbed out, with Twilio behind a flag

## What's next

More on the architecture and the agent design in a later post.
