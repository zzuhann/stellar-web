// 任何會改變公開可見資料（已核准活動/藝人、上架中場地）的 mutation，成功後呼叫這個函式
// 清掉全部公開頁的 ISR 快取。決策見 specs/_decisions/isr-cache-invalidation.md：
// 清全部而非精準列路徑，避免新功能漏清；fire-and-forget，失敗不能讓 mutation 失敗。
export function revalidatePublicPages(): void {
  fetch('/api/revalidate', { method: 'POST' }).catch(() => {
    // 清快取失敗不影響 mutation 本身，靜默吞掉即可
  });
}

// 同上，但等清快取完成（最多 timeoutMs）再回來：主辦按「直接上架」後要馬上導到正式活動頁，
// 先清掉才不會看到上架前快取的「找不到活動」。失敗或逾時一樣不擋流程。
export async function revalidatePublicPagesAndWait(timeoutMs = 3000): Promise<void> {
  try {
    await fetch('/api/revalidate', { method: 'POST', signal: AbortSignal.timeout(timeoutMs) });
  } catch {
    // 清快取失敗不影響上架本身
  }
}
