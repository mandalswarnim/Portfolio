---
title: "I built an iMessage sales agent at Imperial College for Merry Shipmas"
date: 2026-12-15
excerpt: "A Saturday at Merry Shipmas London, the nerdiest Christmas hackathon, at Imperial College White City: I built StaffScout, an agent you text to find London venues that need staff this week."
category: Events
cover: /blog/merry-shipmas-london/pitch.jpg
coverAlt: "Me presenting StaffScout with my laptop in front of an Imperial College Digital Foundry banner"
project: StaffScout
---

Last Saturday I spent the day at Imperial College's White City campus building something for my own day job. I came home with a working product and a really good day behind me.

## The invite

**Merry Shipmas** calls itself "the nerdiest Christmas hackathon". NERDCONF runs it in San Francisco, New York, Bangalore, London and online all at once. The London edition was on Saturday 12 December, 10:00 to 18:00, on the 6th floor at Imperial White City on Wood Lane. The format is one day building in person, then seven more days online to get your project in front of real users before Christmas.

The sponsors had their own challenges: Fetch.ai, Linq, Nebius, Shelled AI, Lovable and OpenAI. The dress code was red and white. It was a great room to spend a Saturday in. Everyone was building something, everyone was happy to talk about it, and Imperial is a lovely place to work for a day.

## The problem I already had

I do business development for a hospitality staffing agency. Most of my week goes on finding out which hotels need staff, then cold calling them.

Here's the thing about small agencies like ours: supplying staff isn't the hard part. Finding clients is. AI sales tools exist, but nobody on a five-person team has time to learn Clay, Apollo *and* a CRM. So I didn't want to build another dashboard. I wanted something you can use from the phone you already have.

## StaffScout: you just text it

**StaffScout** is an iMessage agent. You text it something like *"hotels hiring chefs"* or *"security in Shoreditch"*. It reads new hospitality and security job ads in London, finds the venues hiring right now, ranks them by how urgently they seem to need staff, and replies with the top picks.

![The StaffScout iMessage thread: "HOTELS hiring receptionist" returns 13 venues ranked by score, then "Pitch 1" drafts outreach for Bvlgari Hotel London](/blog/merry-shipmas-london/imessage.jpg)

That's a real thread. I asked for hotels hiring and it came back with 13 venues. At the top was Bvlgari Hotel London, scored 99, with seven open roles posted in the last 48 hours. Then you reply *"pitch 1"* and it writes the first message to that venue, built around the roles they're actually hiring for. From there it's *"email 1"*, *"call 1"* or *"edit 1 shorter"*, and *"pipeline"* shows the leads you're working. The whole thing runs from your phone, with no new app to learn.

(I've blurred my agency's name in the draft.)

## Built with Linq + Nebius

I entered the **Linq** and **Nebius** challenges, because the product depends on both:

- **Linq** gives an agent one API for messaging channels, so StaffScout can live in iMessage and text like a person instead of sitting behind a login.
- **Nebius Token Factory** runs the model that writes the pitches. The draft above was written by **Qwen3-30B-A3B-Instruct-2507** in **1.6 seconds**, quick enough that it feels like a reply, not a job you're waiting on.

The agent also tries to find each venue's website for extra research. When it can't, it says so ("I couldn't find their website") rather than making something up. For a tool that writes to real businesses in your name, that matters.

## Pitching it

![Me presenting StaffScout with my laptop in front of the Imperial College Digital Foundry banner](/blog/merry-shipmas-london/pitch.jpg)

At the end of the day I presented StaffScout in front of the Imperial Digital Foundry banner. I built it solo and didn't place this time, but that wasn't really the point. Explaining a problem I deal with every week to a room of builders, and watching people get it straight away, was the best part of the day.

## What happens next

The Merry Shipmas brief is "find your first users in 7 days", so StaffScout now has a proper home: **[staffscout.swarnimmandal.me](https://staffscout.swarnimmandal.me)**. It runs on a 14-day free trial with no card needed, then £49 a month for a team of up to five people.

![The StaffScout landing page: "Find the London venues that need staff this week."](/blog/merry-shipmas-london/landing.jpg)

Thanks to NERDCONF, the sponsors and Imperial for a brilliant Saturday. If you run a small staffing agency in London and finding clients is the hard part for you too, give it a try.
