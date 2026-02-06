"""
API client for equipment data backend (Basic auth).
"""
import os
import requests
from requests.auth import HTTPBasicAuth

DEFAULT_BASE = "http://127.0.0.1:8000/api"


class EquipmentAPI:
    def __init__(self, base_url=None, username=None, password=None):
        self.base = (base_url or DEFAULT_BASE).rstrip("/")
        self.auth = HTTPBasicAuth(username, password) if (username and password) else None

    def set_auth(self, username, password):
        self.auth = HTTPBasicAuth(username, password) if (username and password) else None

    def upload(self, file_path):
        with open(file_path, "rb") as f:
            r = requests.post(
                f"{self.base}/upload/",
                files={"file": (os.path.basename(file_path), f, "text/csv")},
                auth=self.auth,
                timeout=30,
            )
        r.raise_for_status()
        return r.json()

    def get_summary(self, dataset_id=None):
        url = f"{self.base}/summary/{dataset_id}/" if dataset_id else f"{self.base}/summary/"
        r = requests.get(url, auth=self.auth, timeout=10)
        r.raise_for_status()
        return r.json()

    def get_summary_with_data(self, dataset_id=None):
        url = f"{self.base}/summary-with-data/"
        if dataset_id:
            url += f"?dataset_id={dataset_id}"
        r = requests.get(url, auth=self.auth, timeout=30)
        r.raise_for_status()
        return r.json()

    def get_history(self):
        r = requests.get(f"{self.base}/history/", auth=self.auth, timeout=10)
        r.raise_for_status()
        return r.json()

    def download_report(self, dataset_id=None, save_path=None):
        url = f"{self.base}/report/{dataset_id}/" if dataset_id else f"{self.base}/report/"
        r = requests.get(url, auth=self.auth, timeout=30, stream=True)
        r.raise_for_status()
        if save_path is None:
            cd = r.headers.get("Content-Disposition", "")
            import re
            m = re.search(r'filename="?([^";]+)"?', cd)
            save_path = m.group(1).strip() if m else "report.pdf"
        with open(save_path, "wb") as f:
            for chunk in r.iter_content(8192):
                f.write(chunk)
        return save_path
