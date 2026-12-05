
<script lang="ts">
  type CatalogItem = {
    id: string;
    name: string;
    unitPriceSatang: number;
  };

  const catalogUrl = "/week5/catalog.json";

  async function loadCatalog(): Promise<void> {
    const result = document.querySelector("#catalog-result");
    if (result === null) return;

    result.textContent = "กำลังโหลดข้อมูลจำลอง...";

    try {
      const response = await fetch(catalogUrl);

      if (!response.ok) {
        result.textContent = "HTTP error: " + response.status;
        return;
      }

      const items = (await response.json()) as CatalogItem[];

      if (items.length === 0) {
        result.textContent = "ไม่มีรายการใน mock";
        return;
      }

      result.textContent = items
        .map((item) => item.name + ": " + item.unitPriceSatang + " สตางค์")
        .join("\n");
    } catch {
      result.textContent =
        "ไม่มี HTTP response หรืออ่าน JSON ไม่ได้; ตรวจ Network panel";
    }
  }
</script>

<main>
  <div class="container">
    <div class="header">
      <span class="tag">WEEK 05 / FETCH PRACTICE</span>
      <h1>โหลด Catalog Mock</h1>
      <p>
        ข้อมูลนี้เป็น fixture ของ Web สำหรับฝึก
        ไม่ใช่ Microservice API
      </p>
    </div>

    <div class="content">
      <div class="section-title">
        <span class="dot"></span>
        <h2>ข้อมูลสินค้า</h2>
      </div>

      <button type="button" onclick={loadCatalog}>
        <span>↓</span>
        โหลดข้อมูลจำลอง
      </button>

      <div class="result-container">
        <div class="result-header">
          <span>OUTPUT</span>
          <span class="status">READY</span>
        </div>

        <pre id="catalog-result" aria-live="polite">กดปุ่มเพื่อโหลดข้อมูล</pre>
      </div>
    </div>

    <footer>
      <span>CATALOG SYSTEM</span>
      <span>Powered by Fetch API</span>
    </footer>
  </div>
</main>

<style>
  :global(body) {
    margin: 0;
    background: #222831;
    color: #eeeeee;
    font-family: Arial, sans-serif;
  }

  main {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 24px;
    box-sizing: border-box;
  }

  .container {
    width: 100%;
    max-width: 680px;
    background: #393e46;
    border: 1px solid #505761;
    border-radius: 16px;
    padding: 32px;
    box-sizing: border-box;
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.25);
  }

  .header {
    margin-bottom: 32px;
  }

  .tag {
    color: #00adb5;
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 2px;
  }

  h1 {
    font-size: 30px;
    margin: 12px 0;
  }

  .header p {
    color: #b0b0b0;
    font-size: 14px;
    line-height: 1.7;
  }

  .content {
    background: #222831;
    padding: 24px;
    border-radius: 12px;
  }

  .section-title {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
  }

  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #00adb5;
  }

  h2 {
    font-size: 17px;
    margin: 0;
  }

  button {
    width: 100%;
    padding: 14px;
    background: #d92027;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 15px;
    font-weight: bold;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s;
  }

  button:hover {
    background: #ff4c4c;
    transform: translateY(-2px);
  }

  button:active {
    transform: translateY(0);
  }

  .result-container {
    margin-top: 24px;
    border: 1px solid #505761;
    border-radius: 8px;
    overflow: hidden;
  }

  .result-header {
    display: flex;
    justify-content: space-between;
    padding: 12px 16px;
    background: #393e46;
    color: #b0b0b0;
    font-size: 11px;
    font-weight: bold;
    letter-spacing: 1px;
  }

  .status {
    color: #00adb5;
  }

  pre {
    min-height: 70px;
    margin: 0;
    padding: 18px;
    color: #eeeeee;
    font-size: 14px;
    line-height: 1.8;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-family: Consolas, monospace;
  }

  footer {
    display: flex;
    justify-content: space-between;
    margin-top: 24px;
    color: #858b94;
    font-size: 11px;
    letter-spacing: 1px;
  }

  @media (max-width: 500px) {
    .container {
      padding: 20px;
    }

    .content {
      padding: 16px;
    }

    h1 {
      font-size: 24px;
    }

    footer {
      gap: 10px;
      font-size: 9px;
    }
  }
</style>
    