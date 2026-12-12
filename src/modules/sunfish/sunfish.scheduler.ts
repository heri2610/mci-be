import { env } from "../../config/env";
import { sunfishService } from "./sunfish.service";

export function startSunfishScheduler() {
  let running = false;

  const run = async () => {
    if (running || !env.SUNFISH_TOKEN) return;
    running = true;
    try {
      const result = await sunfishService.process(env.SUNFISH_QUEUE_BATCH_SIZE);
      if (result.claimed > 0) console.log("Sunfish attendance queue processed:", result);
    } catch (error) {
      console.error("Sunfish attendance scheduler failed:", error);
    } finally {
      running = false;
    }
  };

  const timer = setInterval(() => void run(), env.SUNFISH_SCHEDULER_INTERVAL_MS);
  timer.unref();
  return timer;
}
