import { describe, expect, it } from "vitest";
import {
  BUSINESSES,
  greeting,
  greetingVoice,
  respond,
  suggestions,
  summary,
  voiceBusiness,
  type Captured,
  type Step,
} from "@/components/aireception/script";
import { ALL_CLIPS, clipUrl, type Clip } from "@/components/aireception/voice";
import { publicFileExists } from "./public-file";

const dental = BUSINESSES[0];

/** Play caller lines through the script the way TryMe.tsx does. */
function call(lines: string[], company = dental.defaultName) {
  const bizVoice = voiceBusiness(dental, company);
  let step: Step = "name";
  let captured: Captured = {};
  const steps: Step[] = [];
  const replies: string[] = [];
  const clips: Clip[] = [];
  for (const line of lines) {
    const turn = respond(step, line, captured, company, bizVoice);
    captured = { ...captured, ...turn.update };
    step = turn.next;
    steps.push(step);
    replies.push(turn.reply);
    clips.push(...turn.voice);
  }
  return { step, captured, steps, replies, clips, last: replies[replies.length - 1] };
}

const upToMessage = ["Sarah Johnson", "No, it's personal", "07700 900123", "I'd rather not"];

describe("a full call", () => {
  it("collects every detail, reads it back and says goodbye", () => {
    expect(greeting(dental.defaultName)).toContain("thank you for calling Riverside Dental");
    const result = call([
      "my name is sarah johnson.",
      "Yes — Hollis Lettings",
      "it's 07700 900123",
      "Sarah.Johnson@example.com",
      "I'd like to book a check-up.",
      "No rush",
      "Yes, that's right",
    ]);
    expect(result.steps).toEqual(["company", "phone", "email", "message", "urgency", "confirm", "closing"]);
    expect(result.captured).toEqual({
      name: "Sarah Johnson",
      company: "Hollis Lettings",
      phone: "07700 900123",
      email: "sarah.johnson@example.com",
      message: "I'd like to book a check-up.",
      urgency: "low",
    });
    expect(result.replies[2]).toContain("0 7 7 0 0, 9 0 0 1 2 3");
    for (const detail of ["Sarah Johnson", "07700 900123", "sarah.johnson@example.com", "book a check-up"]) {
      expect(result.replies[5]).toContain(detail);
    }
    expect(result.last).toContain("Goodbye");

    const text = summary(result.captured, dental.defaultName);
    for (const detail of ["Sarah Johnson from Hollis Lettings", "07700 900123", "assessed as low"]) {
      expect(text).toContain(detail);
    }
  });

  it.each(BUSINESSES)("reaches the goodbye on the suggested replies: $label", (biz) => {
    for (const pick of [0, 1]) {
      let step: Step = "name";
      let captured: Captured = {};
      for (let turns = 0; step !== "closing" && turns < 10; turns++) {
        // At the confirmation the second chip asks for a correction, so always accept.
        const line = suggestions(step, biz, captured)[step === "confirm" ? 0 : pick];
        const turn = respond(step, line, captured, biz.defaultName, biz.id);
        captured = { ...captured, ...turn.update };
        step = turn.next;
      }
      expect(step).toBe("closing");
    }
  });

  it("records a declined company and email as none", () => {
    expect(call(upToMessage).captured).toMatchObject({ company: null, email: null });
  });
});

describe("corrections", () => {
  it("takes a new number and goes straight back to the confirmation", () => {
    const result = call([...upToMessage, "A check-up", "No rush", "The number's wrong", "020 7946 0018"]);
    expect(result.steps.slice(-2)).toEqual(["phone", "confirm"]);
    expect(result.captured).toMatchObject({ name: "Sarah Johnson", phone: "020 7946 0018", message: "A check-up" });
    expect(result.last).toContain("020 7946 0018");
    expect(result.last).not.toContain("07700");
  });

  it.each<[Step, string]>([
    ["name", "?"],
    ["phone", "12345"],
    ["email", "sarah at example"],
    ["message", "hm"],
  ])("asks again when the %s is unusable", (step, input) => {
    const turn = respond(step, input, {}, dental.defaultName, null);
    expect(turn.next).toBe(step);
    expect(turn.update).toBeUndefined();
  });

  it("admits to being an AI and repeats the question", () => {
    const turn = respond("phone", "Are you a real person?", {}, dental.defaultName, null);
    expect(turn.reply).toContain("AI virtual assistant");
    expect(turn.reply).toContain("best number");
    expect(turn.next).toBe("phone");
  });
});

describe("curly apostrophes, the iPhone keyboard default", () => {
  it("accepts a confirmation", () => {
    expect(call([...upToMessage, "A check-up", "No rush", "That’s right"]).step).toBe("closing");
  });

  it("accepts a declined email", () => {
    const result = call([...upToMessage.slice(0, 3), "I’d rather not"]);
    expect(result.step).toBe("message");
    expect(result.captured.email).toBeNull();
  });

  it.each([
    ["It’s Sarah", "Sarah"],
    ["I’m James O’Connor", "James O'Connor"],
  ])("takes the name from %j", (answer, name) => {
    expect(call([answer]).captured.name).toBe(name);
  });

  it("hears that it isn’t urgent", () => {
    expect(call([...upToMessage, "It isn’t urgent"]).step).toBe("urgency");
    expect(call([...upToMessage, "A check-up", "It isn’t urgent"]).captured.urgency).toBe("low");
  });
});

describe("confirmation", () => {
  const upToConfirm = [...upToMessage, "A check-up", "No rush"];

  it.each([
    "Yes, but the number's wrong",
    "Yes, but the number’s wrong",
    "Yeah the number is incorrect",
    "Yes, but that's not quite right",
    "Yes, but there's a mistake in the number",
  ])("asks for the number again on %j", (answer) => {
    const result = call([...upToConfirm, answer]);
    expect(result.step).toBe("phone");
    expect(result.clips.at(-1)).toBe("wrong-number");
  });

  it.each(["Yes", "Yes, that's right", "Yes, nothing wrong there", "Yes, no mistakes", "Yes, but please call after 5"])(
    "ends the call on %j",
    (answer) => {
      expect(call([...upToConfirm, answer]).step).toBe("closing");
    },
  );
});

describe("capital letters", () => {
  it.each([
    ["sarah's salon", "Sarah's Salon"],
    ["SARAH’S SALON", "Sarah's Salon"],
    ["you're gorgeous", "You're Gorgeous"],
    ["o'connor & d'angelo", "O'Connor & D'Angelo"],
    ["smith-jones lettings", "Smith-Jones Lettings"],
  ])("writes the company %j as %j", (answer, company) => {
    expect(call(["Sarah Johnson", answer]).captured.company).toBe(company);
  });
});

describe("urgency", () => {
  it("skips the question when the message is already urgent", () => {
    const result = call([...upToMessage, "My boiler has a leak"]);
    expect(result.step).toBe("confirm");
    expect(result.captured.urgency).toBe("urgent");
    expect(summary(result.captured, dental.defaultName)).toContain("as a priority");
  });

  it("does not mistake a denial for an emergency", () => {
    expect(call([...upToMessage, "It's not an emergency, just a check-up"]).step).toBe("urgency");
  });

  it.each([
    ["Yes, it's urgent", "urgent"],
    ["Today if possible", "high"],
    ["Not sure", "medium"],
    ["It's not urgent", "low"],
    ["Yes", "urgent"],
    ["Yes, today please", "urgent"],
    ["Yes, it can wait", "low"],
    ["Yes, it can probably wait", "low"],
    ["Yes, no rush", "low"],
    ["Yes, it can't wait until next week", "urgent"],
  ])("reads the answer %j as %s", (answer, urgency) => {
    expect(call([...upToMessage, "A check-up", answer]).captured.urgency).toBe(urgency);
  });
});

describe("voice clips", () => {
  it("all have a recording", () => {
    expect(ALL_CLIPS.filter((clip) => !publicFileExists(clipUrl(clip)))).toEqual([]);
  });

  it("name the business only when the caller kept its default name", () => {
    const goodbye = [...upToMessage, "A check-up", "No rush", "Yes"];
    expect(greetingVoice(voiceBusiness(dental, dental.defaultName))[0]).toBe("greet-dental");
    expect(call(goodbye).clips).toContain("bye-dental");
    expect(greetingVoice(voiceBusiness(dental, "My Clinic"))[0]).toBe("greet-generic");
    expect(call(goodbye, "My Clinic").clips).toContain("bye-generic");
  });

  it("use generic lines for details that were never recorded", () => {
    const { clips } = call(["Priya Shah", "No", "0161 496 0123", "priya@example.com"]);
    expect(clips).toEqual(expect.arrayContaining(["thanks", "readback-generic", "email-generic"]));
  });
});
