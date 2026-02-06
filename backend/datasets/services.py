"""
CSV parsing and summary computation using Pandas.
"""
import pandas as pd
from django.conf import settings


def compute_summary(df: pd.DataFrame) -> dict:
    """Compute total count, basic stats for numeric columns, and distribution for object/category columns."""
    total_count = len(df)
    numeric_stats = {}
    averages = {}
    for col in df.select_dtypes(include=['number']).columns:
        s = df[col].dropna()
        if s.empty:
            continue
        avg = float(s.mean())
        mn = float(s.min())
        mx = float(s.max())
        numeric_stats[col] = {
            'avg': round(avg, 2),
            'min': round(mn, 2),
            'max': round(mx, 2),
        }
        # Backwards compatible field used by existing clients/PDF.
        averages[col] = numeric_stats[col]['avg']
    # Prefer 'equipment_type' if present, else first object column
    dist_col = None
    if 'equipment_type' in df.columns:
        dist_col = 'equipment_type'
    else:
        obj_cols = df.select_dtypes(include=['object']).columns
        if len(obj_cols):
            dist_col = obj_cols[0]
    equipment_type_distribution = {}
    if dist_col is not None:
        equipment_type_distribution = df[dist_col].value_counts().to_dict()
        equipment_type_distribution = {str(k): int(v) for k, v in equipment_type_distribution.items()}
    return {
        'total_count': total_count,
        'averages': averages,
        'numeric_stats': numeric_stats,
        'equipment_type_distribution': equipment_type_distribution,
    }


def read_csv_from_file(file) -> pd.DataFrame:
    """Read CSV from Django UploadedFile."""
    return pd.read_csv(file)


def trim_old_datasets(user=None):
    """Keep only the last MAX_STORED_DATASETS uploads per user; delete older ones and their files."""
    from .models import UploadedDataset
    max_n = getattr(settings, 'MAX_STORED_DATASETS', 5)
    qs = UploadedDataset.objects.order_by('-created_at')
    if user:
        qs = qs.filter(uploaded_by=user)
    to_delete = list(qs[max_n:])
    for ds in to_delete:
        if ds.file:
            ds.file.delete(save=False)
        ds.delete()
