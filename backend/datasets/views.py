"""
API: upload CSV, data summary, history (last 5), PDF report.
"""
import io
from django.conf import settings
from django.contrib.auth import get_user_model
from django.http import FileResponse, HttpResponse
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import UploadedDataset

User = get_user_model()
from .serializers import UploadedDatasetSerializer, DataSummarySerializer
from .services import compute_summary, read_csv_from_file, trim_old_datasets
from .pdf_report import build_pdf_report


class UploadCSVView(APIView):
    """Upload a CSV file; compute and store summary; keep last 5."""
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [IsAuthenticated]

    def post(self, request):
        file = request.FILES.get('file')
        if not file or not file.name.lower().endswith('.csv'):
            return Response(
                {'error': 'Please upload a CSV file.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            df = read_csv_from_file(file)
        except Exception as e:
            return Response(
                {'error': f'Invalid CSV: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        summary = compute_summary(df)
        name = file.name
        uploaded_by = request.user if isinstance(request.user, User) else None
        ds = UploadedDataset(
            name=name,
            total_count=summary['total_count'],
            summary_json=summary,
            uploaded_by=uploaded_by,
        )
        ds.file.save(name, file, save=False)
        ds.save()
        trim_old_datasets(request.user)
        return Response({
            'id': ds.id,
            'name': ds.name,
            'summary': summary,
        }, status=status.HTTP_201_CREATED)


class DataSummaryView(APIView):
    """Return summary for the latest upload or for a given dataset id (filtered by current user)."""
    permission_classes = [IsAuthenticated]

    def get(self, request, dataset_id=None):
        if dataset_id:
            try:
                ds = UploadedDataset.objects.get(pk=dataset_id, uploaded_by=request.user)
            except UploadedDataset.DoesNotExist:
                return Response({'error': 'Dataset not found.'}, status=status.HTTP_404_NOT_FOUND)
        else:
            ds = UploadedDataset.objects.filter(uploaded_by=request.user).order_by('-created_at').first()
        if not ds:
            return Response(
                {'error': 'No dataset uploaded yet.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        summary = ds.summary_json
        summary['id'] = ds.id
        summary['name'] = ds.name
        summary['created_at'] = ds.created_at
        return Response(summary)


class DataSummaryWithDataView(APIView):
    """Return summary + full table for charts (filtered by current user). Optional ?dataset_id=."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        dataset_id = request.query_params.get('dataset_id')
        if dataset_id:
            try:
                ds = UploadedDataset.objects.get(pk=dataset_id, uploaded_by=request.user)
            except UploadedDataset.DoesNotExist:
                return Response({'error': 'Dataset not found.'}, status=status.HTTP_404_NOT_FOUND)
        else:
            ds = UploadedDataset.objects.filter(uploaded_by=request.user).order_by('-created_at').first()
        if not ds or not ds.file:
            return Response(
                {'error': 'No dataset with file available.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        try:
            df = read_csv_from_file(ds.file)
        except Exception as e:
            return Response(
                {'error': f'Could not read stored file: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        summary = compute_summary(df)
        summary['id'] = ds.id
        summary['name'] = ds.name
        summary['created_at'] = ds.created_at
        summary['raw_columns'] = list(df.columns)
        summary['raw_data'] = df.fillna('').to_dict('records')
        return Response(summary)


class HistoryView(APIView):
    """List last 5 uploaded datasets with summary (filtered by current user)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = UploadedDataset.objects.filter(uploaded_by=request.user).order_by('-created_at')[: settings.MAX_STORED_DATASETS]
        serializer = UploadedDatasetSerializer(qs, many=True)
        return Response(serializer.data)


class PDFReportView(APIView):
    """Generate and return a PDF report for latest or given dataset_id (filtered by current user)."""
    permission_classes = [IsAuthenticated]

    def get(self, request, dataset_id=None):
        if dataset_id:
            try:
                ds = UploadedDataset.objects.get(pk=dataset_id, uploaded_by=request.user)
            except UploadedDataset.DoesNotExist:
                return Response({'error': 'Dataset not found.'}, status=status.HTTP_404_NOT_FOUND)
        else:
            ds = UploadedDataset.objects.filter(uploaded_by=request.user).order_by('-created_at').first()
        if not ds:
            return Response(
                {'error': 'No dataset uploaded yet.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        buffer = build_pdf_report(ds)
        buffer.seek(0)
        return FileResponse(
            buffer,
            as_attachment=True,
            filename=f'report_{ds.name}.pdf',
            content_type='application/pdf',
        )
