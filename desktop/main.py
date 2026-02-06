#!/usr/bin/env python3
"""
Equipment Data Desktop App – PyQt5 + Matplotlib.
Upload CSV, view summary, charts, table, history (last 5), PDF report. Basic auth.
"""
import sys
from pathlib import Path

from PyQt5.QtWidgets import (
    QApplication,
    QMainWindow,
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QLabel,
    QPushButton,
    QLineEdit,
    QFileDialog,
    QTableWidget,
    QTableWidgetItem,
    QTabWidget,
    QDialog,
    QFormLayout,
    QDialogButtonBox,
    QMessageBox,
    QComboBox,
    QGroupBox,
    QScrollArea,
    QFrame,
    QHeaderView,
)
from PyQt5.QtCore import Qt
from PyQt5.QtGui import QFont

from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas
from matplotlib.figure import Figure
import matplotlib.pyplot as plt

from api_client import EquipmentAPI, DEFAULT_BASE


class LoginDialog(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Sign in")
        self.setMinimumWidth(320)
        layout = QFormLayout(self)
        self.user_edit = QLineEdit(self)
        self.user_edit.setPlaceholderText("Username")
        self.pass_edit = QLineEdit(self)
        self.pass_edit.setPlaceholderText("Password")
        self.pass_edit.setEchoMode(QLineEdit.Password)
        layout.addRow("Username:", self.user_edit)
        layout.addRow("Password:", self.pass_edit)
        self.buttons = QDialogButtonBox(
            QDialogButtonBox.Ok | QDialogButtonBox.Cancel
        )
        self.buttons.accepted.connect(self.accept)
        self.buttons.rejected.connect(self.reject)
        layout.addRow(self.buttons)
        self.user_edit.setFocus()

    def get_credentials(self):
        return self.user_edit.text().strip(), self.pass_edit.text()


class MatplotlibWidget(QFrame):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.figure = Figure(facecolor="#1a1a20")
        self.canvas = FigureCanvas(self.figure)
        layout = QVBoxLayout(self)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.addWidget(self.canvas)

    def clear(self):
        self.figure.clear()

    def plot_doughnut(self, labels, values, title="Distribution"):
        self.figure.clear()
        ax = self.figure.add_subplot(111)
        ax.set_facecolor("#1a1a20")
        colors = plt.cm.Set3(range(len(labels)))
        wedges, texts, autotexts = ax.pie(
            values, labels=labels, autopct="%1.1f%%",
            colors=colors, startangle=90
        )
        for t in texts:
            t.set_color("white")
        for t in autotexts:
            t.set_color("white")
        ax.set_title(title, color="white", fontsize=12)
        self.canvas.draw()

    def plot_bar(self, labels, values, title="Averages"):
        self.figure.clear()
        ax = self.figure.add_subplot(111)
        ax.set_facecolor("#1a1a20")
        ax.tick_params(colors="white")
        ax.spines["bottom"].set_color("white")
        ax.spines["left"].set_color("white")
        for spine in ["top", "right"]:
            ax.spines[spine].set_visible(False)
        x = range(len(labels))
        bars = ax.bar(x, values, color="#6366f1", edgecolor="none")
        ax.set_xticks(x)
        ax.set_xticklabels(labels, rotation=45, ha="right", color="white")
        ax.set_ylabel("Average", color="white")
        ax.set_title(title, color="white", fontsize=12)
        self.figure.tight_layout()
        self.canvas.draw()


class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.api = EquipmentAPI()
        self.credentials = None
        self.current_data = None
        self.history_list = []
        self.selected_dataset_id = None
        self.setWindowTitle("Equipment Data – Desktop")
        self.setMinimumSize(900, 700)
        self.resize(1000, 750)

        central = QWidget()
        self.setCentralWidget(central)
        layout = QVBoxLayout(central)

        # Top bar
        top = QHBoxLayout()
        self.upload_btn = QPushButton("Upload CSV")
        self.upload_btn.clicked.connect(self.do_upload)
        self.history_combo = QComboBox()
        self.history_combo.setMinimumWidth(220)
        self.history_combo.currentIndexChanged.connect(self.on_history_select)
        self.refresh_btn = QPushButton("Refresh")
        self.refresh_btn.clicked.connect(self.load_data)
        self.pdf_btn = QPushButton("Download PDF Report")
        self.pdf_btn.clicked.connect(self.do_pdf)
        self.logout_btn = QPushButton("Log out")
        self.logout_btn.clicked.connect(self.logout)
        top.addWidget(QLabel("Dataset:"))
        top.addWidget(self.history_combo)
        top.addWidget(self.refresh_btn)
        top.addWidget(self.upload_btn)
        top.addWidget(self.pdf_btn)
        top.addStretch()
        top.addWidget(self.logout_btn)
        layout.addLayout(top)

        # Summary
        self.summary_label = QLabel("Summary will appear here after loading data.")
        self.summary_label.setWordWrap(True)
        self.summary_label.setStyleSheet("padding: 8px; background: #1a1a20; border-radius: 6px;")
        layout.addWidget(self.summary_label)

        # Tabs: Charts | Table
        tabs = QTabWidget()
        charts_widget = QWidget()
        charts_layout = QHBoxLayout(charts_widget)
        self.chart_dist = MatplotlibWidget(self)
        self.chart_avg = MatplotlibWidget(self)
        charts_layout.addWidget(self.chart_dist, 1)
        charts_layout.addWidget(self.chart_avg, 1)
        tabs.addTab(charts_widget, "Charts")

        table_widget = QWidget()
        table_layout = QVBoxLayout(table_widget)
        self.table = QTableWidget()
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeToContents)
        table_layout.addWidget(self.table)
        tabs.addTab(table_widget, "Table")

        layout.addWidget(tabs)

        self.statusBar().showMessage("Ready. Sign in and load data.")

    def ensure_auth(self):
        if self.credentials is not None:
            return True
        dlg = LoginDialog(self)
        if dlg.exec_() != QDialog.Accepted:
            return False
        user, password = dlg.get_credentials()
        self.api.set_auth(user, password)
        self.credentials = (user, password)
        self.setWindowTitle(f"Equipment Data – Desktop ({user})")
        return True

    def do_upload(self):
        if not self.ensure_auth():
            return
        path, _ = QFileDialog.getOpenFileName(
            self, "Select CSV", "", "CSV (*.csv)"
        )
        if not path:
            return
        try:
            self.api.upload(path)
            self.statusBar().showMessage("Uploaded successfully.")
            self.load_history()
            self.load_data()
        except Exception as e:
            QMessageBox.critical(self, "Upload failed", str(e))

    def load_history(self):
        try:
            self.history_list = self.api.get_history()
        except Exception:
            self.history_list = []
        self.history_combo.blockSignals(True)
        self.history_combo.clear()
        self.history_combo.addItem("Latest", None)
        for item in self.history_list:
            self.history_combo.addItem(
                f"{item['name']} ({item['total_count']} rows)",
                item["id"],
            )
        self.history_combo.blockSignals(False)

    def on_history_select(self, index):
        self.selected_dataset_id = self.history_combo.currentData()
        self.load_data()

    def load_data(self):
        if not self.ensure_auth():
            return
        self.statusBar().showMessage("Loading…")
        try:
            self.load_history()
            data = self.api.get_summary_with_data(self.selected_dataset_id)
        except Exception as e:
            self.statusBar().showMessage("")
            QMessageBox.critical(self, "Load failed", str(e))
            return
        self.current_data = data
        self.statusBar().showMessage("Data loaded.")

        # Summary text
        s = data
        total = s.get("total_count", 0)
        avgs = s.get("averages", {})
        dist = s.get("equipment_type_distribution", {})
        parts = [f"Total records: {total}"]
        if avgs:
            parts.append("Averages: " + ", ".join(f"{k}={v}" for k, v in list(avgs.items())[:5]))
        if dist:
            parts.append("Distribution: " + ", ".join(f"{k}: {v}" for k, v in list(dist.items())[:6]))
        self.summary_label.setText(" | ".join(parts))

        # Charts
        if dist:
            self.chart_dist.plot_doughnut(
                list(dist.keys()), list(dist.values()),
                title="Equipment type distribution"
            )
        else:
            self.chart_dist.clear()
            self.chart_dist.canvas.draw()
        if avgs:
            self.chart_avg.plot_bar(
                list(avgs.keys()), list(avgs.values()),
                title="Averages (numeric columns)"
            )
        else:
            self.chart_avg.clear()
            self.chart_avg.canvas.draw()

        # Table
        cols = s.get("raw_columns", [])
        rows = s.get("raw_data", [])
        self.table.setColumnCount(len(cols))
        self.table.setRowCount(len(rows))
        self.table.setHorizontalHeaderLabels(cols)
        for i, row in enumerate(rows):
            for j, col in enumerate(cols):
                self.table.setItem(i, j, QTableWidgetItem(str(row.get(col, ""))))
        self.table.resizeColumnsToContents()

    def do_pdf(self):
        if not self.ensure_auth():
            return
        path, _ = QFileDialog.getSaveFileName(
            self, "Save PDF report", "report.pdf", "PDF (*.pdf)"
        )
        if not path:
            return
        try:
            self.api.download_report(self.selected_dataset_id, save_path=path)
            self.statusBar().showMessage(f"Saved: {path}")
            QMessageBox.information(self, "PDF", f"Report saved to {path}")
        except Exception as e:
            QMessageBox.critical(self, "PDF failed", str(e))

    def logout(self):
        self.credentials = None
        self.api.set_auth(None, None)
        self.current_data = None
        self.history_list = []
        self.history_combo.clear()
        self.summary_label.setText("Signed out. Use Upload or Refresh to sign in again.")
        self.chart_dist.clear()
        self.chart_avg.clear()
        self.chart_dist.canvas.draw()
        self.chart_avg.canvas.draw()
        self.table.setRowCount(0)
        self.table.setColumnCount(0)
        self.setWindowTitle("Equipment Data – Desktop")
        self.statusBar().showMessage("Signed out.")


def main():
    app = QApplication(sys.argv)
    app.setStyle("Fusion")
    win = MainWindow()
    win.show()
    sys.exit(app.exec_())


if __name__ == "__main__":
    main()
