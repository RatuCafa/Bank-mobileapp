import { NewsResponse } from "../../types/news";

const API_KEY =
  "sk_7f4b49410f25b5b8695d2ab811a5e137cd3ba5753d075b2e1fda329073c5e01c";

export function getFinancialNews(
  query: string = "market",
  pageSize: number = 10,
): Promise<NewsResponse> {
  return new Promise((resolve, reject) => {
    const url = "https://api.finlight.me/v2/articles";

    fetch(url, {
      method: "POST", 
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY, 
      },
      body: JSON.stringify({
        query: query, 
        language: "en", 
        order: "DESC", 
        pageSize: pageSize, 
        page: 1,
      }),
    })
      .then((response) => {
        if (response.ok) {
          resolve(response.json());
        } else {
          reject(
            `Gagal mengambil data dari server (Status: ${response.status}).`,
          );
        }
      })
      .catch((error) => {
        console.error("Fetch error:", error);
        reject("Terjadi kesalahan jaringan.");
      });
  });
}
