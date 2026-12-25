<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<main>
  <h1>ทรัพยากรตัวอย่าง</h1>
  <p>รายการมาจาก Web-owned mock; ไม่ได้เรียก Microservice API</p>

  <h2>รายการ</h2>
  {#if data.state === 'ready'}
    <ul>
      {#each data.resources as resource (resource.id)}
        <li>
          <strong>{resource.name}</strong>
          <span>{resource.code}</span>
          <span>{resource.isActive ? 'พร้อมใช้งาน' : 'ปิดใช้งาน'}</span>
        </li>
      {/each}
    </ul>
  {:else if data.state === 'empty'}
    <p>ไม่พบ resources ใน mock</p>
  {:else}
    <p role="alert">{data.message}</p>
  {/if}

  <p>สถานะ demo login เปลี่ยน UI เท่านั้น ไม่ได้ป้องกันข้อมูลใน API</p>
</main>
