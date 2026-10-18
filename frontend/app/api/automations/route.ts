import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data", "automations.json");

function getAutomationsFromFile() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading automations file:", error);
    return [];
  }
}

function saveAutomationsToFile(automations: any[]) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(automations, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error writing automations file:", error);
    return false;
  }
}

export async function GET() {
  const automations = getAutomationsFromFile();
  return NextResponse.json({ success: true, data: automations });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const automations = getAutomationsFromFile();

    if (body.bulk && Array.isArray(body.automations)) {
      saveAutomationsToFile(body.automations);
      return NextResponse.json({ success: true, data: body.automations });
    }

    const { id, name, status, triggerType, matchingMode, keyword, actionType, replyMessage, buttons } = body;

    const existingIndex = automations.findIndex((r: any) => r.id === id);

    const newRule = {
      id: id || `rule_${Date.now()}`,
      name: name || "New Automation",
      status: status || "Active",
      created: existingIndex >= 0 ? automations[existingIndex].created : "Today",
      triggerType: triggerType || "keyword",
      matchingMode: matchingMode || "exact",
      keyword: keyword || "hi",
      actionType: actionType || "interactive_buttons",
      replyMessage: replyMessage || "Welcome! Please select an option:",
      buttons: Array.isArray(buttons) ? buttons.slice(0, 3) : []
    };

    if (existingIndex >= 0) {
      automations[existingIndex] = newRule;
    } else {
      automations.unshift(newRule);
    }

    saveAutomationsToFile(automations);

    return NextResponse.json({ success: true, data: newRule, all: automations });
  } catch (error) {
    console.error("API Automations Error:", error);
    return NextResponse.json({ success: false, error: "Failed to save automation" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing rule ID" }, { status: 400 });
    }

    const automations = getAutomationsFromFile();
    const filtered = automations.filter((r: any) => r.id !== id);
    saveAutomationsToFile(filtered);

    return NextResponse.json({ success: true, data: filtered });
  } catch (error) {
    console.error("API Automations Delete Error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete automation" }, { status: 500 });
  }
}
