import { act, cleanup, render } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import DogSelector from "./DogSelector";

const order = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ order }) }) }) },
}));
const user = { id: "owner" } as User;
const first = { id: "a", name: "Noki" };
const second = { id: "b", name: "Halla" };
const rows = { data: [first, second], error: null };

beforeEach(() => {
  vi.useFakeTimers();
  order.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("selects the first dog once without a delayed callback that can clear new weight input", async () => {
  order.mockResolvedValue(rows);
  const onDogSelect = vi.fn();
  const view = render(<DogSelector user={user} onDogSelect={onDogSelect} />);
  await act(async () => {
    await Promise.resolve();
  });
  expect(onDogSelect).toHaveBeenCalledWith(first.id, first);
  view.rerender(
    <DogSelector
      user={user}
      onDogSelect={onDogSelect}
      selectedDogId={first.id}
    />,
  );
  await act(async () => {
    await vi.runAllTimersAsync();
  });
  expect(onDogSelect).toHaveBeenCalledTimes(1);
});

it("ignores an older response after the dog has changed or the selector was unmounted", async () => {
  let finish!: (data: typeof rows) => void;
  order
    .mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    )
    .mockResolvedValue(rows);
  const onDogSelect = vi.fn();
  const view = render(<DogSelector user={user} onDogSelect={onDogSelect} />);
  view.rerender(
    <DogSelector
      user={user}
      onDogSelect={onDogSelect}
      selectedDogId={second.id}
    />,
  );
  await act(async () => {
    finish(rows);
    await vi.runAllTimersAsync();
  });
  expect(onDogSelect).not.toHaveBeenCalled();
  order.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  view.rerender(<DogSelector user={user} onDogSelect={onDogSelect} />);
  view.unmount();
  await act(async () => {
    finish(rows);
    await vi.runAllTimersAsync();
  });
  expect(onDogSelect).not.toHaveBeenCalled();
});
