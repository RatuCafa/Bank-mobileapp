import { NewsResponse } from "../../types/News";

const API_KEY = process.env.EXPO_PUBLIC_FINLIGHT_API_KEY;

export function getFinancialNews(
  query: string = "market",
  pageSize: number = 10,
): Promise<NewsResponse> {
  return new Promise((resolve, reject) => {
    if (!API_KEY) {
      reject("EXPO_PUBLIC_FINLIGHT_API_KEY belum dikonfigurasi.");
      return;
    }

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
