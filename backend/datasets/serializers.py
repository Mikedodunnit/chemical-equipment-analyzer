from rest_framework import serializers
from .models import UploadedDataset


class UploadedDatasetSerializer(serializers.ModelSerializer):
    class Meta:
        model = UploadedDataset
        fields = ['id', 'name', 'total_count', 'summary_json', 'created_at']


class DataSummarySerializer(serializers.Serializer):
    total_count = serializers.IntegerField()
    averages = serializers.DictField()
    equipment_type_distribution = serializers.DictField()
    raw_columns = serializers.ListField(child=serializers.CharField(), required=False)
    raw_data = serializers.ListField(required=False)
