"""
Store metadata and summary for uploaded CSV datasets. Keep last 5.
"""
from django.db import models
from django.conf import settings


class UploadedDataset(models.Model):
    """One uploaded CSV with computed summary (last 5 kept)."""
    name = models.CharField(max_length=255)
    file = models.FileField(upload_to='uploads/', null=True, blank=True)
    total_count = models.IntegerField(default=0)
    # Store JSON summary: averages per numeric column, equipment_type distribution, etc.
    summary_json = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name
