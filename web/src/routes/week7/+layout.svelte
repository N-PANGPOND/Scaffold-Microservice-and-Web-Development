<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
  let demoSignedIn = $state(false);
</script>

<svelte:head>
  <title>Week 7 — Routing and data loading</title>
</svelte:head>

<nav aria-label="เมนูตัวอย่าง Week 7">
  <a href="/week7">หน้าทรัพยากร</a>
  <a href="/week7/account">หน้าบัญชีตัวอย่าง</a>

  <div class="auth-demo">
    {#if demoSignedIn}
      <button type="button" onclick={() => (demoSignedIn = false)}>
        ออกจากระบบตัวอย่าง
      </button>
      <p role="status">สถานะ UI: เข้าระบบตัวอย่างในหน้านี้แล้ว</p>
    {:else}
      <button type="button" onclick={() => (demoSignedIn = true)}>
        เข้าสู่ระบบตัวอย่าง
      </button>
      <p role="status">สถานะ UI: ยังไม่ได้เข้าสู่ระบบตัวอย่าง</p>
    {/if}
  </div>
</nav>

{@render children()}

<style>
  :global(body) {
    margin: 0;
    font-family: system-ui, -apple-system, sans-serif;
    background-color: #f8fafc;
    color: #0f172a;
  }

  /* สไตล์แถบเมนู (ใช้เฉพาะใน +layout.svelte) */
  nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    padding: 0.875rem 1.5rem;
    background-color: #1e293b;
    color: #ffffff;
  }

  nav a {
    color: #e2e8f0;
    text-decoration: none;
    font-weight: 500;
  }

  nav a:hover {
    color: #ffffff;
    text-decoration: underline;
  }

  .auth-demo {
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.875rem;
  }

  /* สไตล์เนื้อหาหลักที่ใช้ร่วมกันทั้ง /week7 และ /week7/account */
  :global(main) {
    max-width: 780px;
    margin: 2rem auto;
    padding: 1.5rem;
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
  }

  :global(main h1) {
    margin-top: 0;
    font-size: 1.5rem;
    color: #0f172a;
  }

  :global(main h2) {
    margin-top: 1.5rem;
    font-size: 1.15rem;
    color: #334155;
  }

  :global(button) {
    padding: 0.45rem 0.9rem;
    border: none;
    border-radius: 6px;
    background-color: #2563eb;
    color: #ffffff;
    font-size: 0.9rem;
    cursor: pointer;
  }

  :global(button:hover) {
    background-color: #1d4ed8;
  }

  /* กล่องสถานะและแจ้งเตือน */
  :global(p[role='status']) {
    display: inline-block;
    padding: 0.35rem 0.75rem;
    border-radius: 6px;
    font-size: 0.9rem;
  }

  :global(p[role='alert']) {
    padding: 0.75rem 1rem;
    background-color: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
    border-radius: 6px;
  }

  /* รายการทรัพยากร */
  :global(main ul) {
    list-style: none;
    padding: 0;
    margin: 0.75rem 0 1.25rem;
    display: grid;
    gap: 0.6rem;
  }

  :global(main li) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background-color: #f8fafc;
  }

  :global(main li span) {
    font-size: 0.875rem;
    color: #475569;
  }
</style>