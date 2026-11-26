import { Datanew } from "../../types/data";

export function getData(query: string, pageSize: number): Promise<Datanew> {
  return new Promise((resolve, reject) => {
    const url = "https://reqres.in/api/users";
    fetch(url).then((response) => {
      if (response.ok) {
        resolve(response.json());
      } else {
        reject(
          `Gagal mengambil data dari server (Status: ${response.status}).`,
        );
      }
      console.log("https://reqres.in/api/users")
    });
  });
  
}
