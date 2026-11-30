import { useSyncExternalStore } from "react";

type AdtractionChoice = "allowed" | "declined";
const choiceKey = "pentulaskuri-adtraction-choice-v2";
const previousChoiceKey = "pentulaskuri-adtraction-choice-v1";
const choiceEvent = "pentulaskuri-adtraction-change";
let sessionChoice: AdtractionChoice | null = null;

function getChoice(): AdtractionChoice | null {
  if (sessionChoice) return sessionChoice;
  try {
    const choice =
      window.localStorage.getItem(choiceKey) ??
      window.localStorage.getItem(previousChoiceKey);
    return choice === "allowed" || choice === "declined" ? choice : null;
  } catch {
    return null;
  }
}

export function setAdtractionChoice(choice: AdtractionChoice) {
  sessionChoice = choice;
  try {
    window.localStorage.setItem(choiceKey, choice);
  } catch {
    // This tab still respects the choice when storage is unavailable.
  }
  window.dispatchEvent(new Event(choiceEvent));
}

function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (
      event.key !== choiceKey &&
      event.key !== previousChoiceKey &&
      event.key !== null
    ) {
      return;
    }
    sessionChoice = null;
    notify();
  }
  window.addEventListener(choiceEvent, notify);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(choiceEvent, notify);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAdtractionChoice() {
  return useSyncExternalStore(subscribe, getChoice, () => null);
}
