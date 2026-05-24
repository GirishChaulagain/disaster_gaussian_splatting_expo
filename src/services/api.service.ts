import axios from 'axios';
import * as FileSystem from 'expo-file-system';

const DEFAULT_BASE_URL = 'http://127.0.0.1:8000';

class ApiService {
    private static instance: ApiService;
    private baseUrl: string = DEFAULT_BASE_URL;

    private constructor() { }

    public static getInstance(): ApiService {
        if (!ApiService.instance) {
            ApiService.instance = new ApiService();
        }
        return ApiService.instance;
    }

    public getBaseUrl(): string {
        return this.baseUrl;
    }

    public setBaseUrl(url: string): void {
        this.baseUrl = url.endsWith('/') ? url.slice(0, -1) : url;
    }

    // --- STAGE 1: Direct Splat Ingestion ---

    async createSplatMetadata(data: {
        title: string;
        description?: string;
        disaster_type: string;
        severity: string;
        latitude: number;
        longitude: number;
        altitude?: number;
    }) {
        const response = await axios.post(`${this.baseUrl}/api/v1/splats/`, data);
        return response.data;
    }

    async uploadDirectSplatFile(splatId: string, fileUri: string) {
        const formData = new FormData();
        const fileName = fileUri.split('/').pop() || 'upload.splat';
        const type = fileName.endsWith('.ply') ? 'application/octet-stream' : 'application/octet-stream';

        // @ts-ignore
        formData.append('file', {
            uri: fileUri,
            name: fileName,
            type: type,
        });

        const response = await axios.post(`${this.baseUrl}/api/v1/splats/${splatId}/upload-asset`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }

    // --- STAGE 2: Video Ingestion ---

    async uploadDisasterVideo(data: {
        title: string;
        description?: string;
        disaster_type: string;
        severity: string;
        latitude: number;
        longitude: number;
        altitude?: number;
        videoUri: string;
    }) {
        const formData = new FormData();
        formData.append('title', data.title);
        if (data.description) formData.append('description', data.description);
        formData.append('disaster_type', data.disaster_type);
        formData.append('severity', data.severity);
        formData.append('latitude', data.latitude.toString());
        formData.append('longitude', data.longitude.toString());
        formData.append('altitude', (data.altitude || 0).toString());

        const fileName = data.videoUri.split('/').pop() || 'video.mp4';
        const ext = fileName.split('.').pop()?.toLowerCase();
        const type = ext === 'mp4' ? 'video/mp4' : (ext === 'mov' ? 'video/quicktime' : 'video/x-msvideo');

        // @ts-ignore
        formData.append('file', {
            uri: data.videoUri,
            name: fileName,
            type: type,
        });

        const response = await axios.post(`${this.baseUrl}/api/v1/jobs/upload-video`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }

    async getJobStatus(jobId: string) {
        const response = await axios.get(`${this.baseUrl}/api/v1/jobs/${jobId}`);
        return response.data;
    }

    async getJobByCapture(captureId: string) {
        const response = await axios.get(`${this.baseUrl}/api/v1/jobs/capture/${captureId}`);
        return response.data;
    }

    // --- STAGE 3: Search & Details ---

    async searchSplatsByRadius(lat: number, lon: number, radiusKm: number = 5.0) {
        const response = await axios.get(`${this.baseUrl}/api/v1/splats/search`, {
            params: { lat, lon, radius_km: radiusKm },
        });
        return response.data;
    }

    async searchSplatsGeoJSON(lat: number, lon: number, radiusKm: number = 5.0) {
        const response = await axios.get(`${this.baseUrl}/api/v1/splats/search/geojson`, {
            params: { lat, lon, radius_km: radiusKm },
        });
        return response.data;
    }

    async getSplatDetails(splatId: string) {
        const response = await axios.get(`${this.baseUrl}/api/v1/splats/${splatId}`);
        return response.data;
    }

    async updateSplatCalibration(splatId: string, data: any) {
        const response = await axios.patch(`${this.baseUrl}/api/v1/splats/${splatId}`, data);
        return response.data;
    }

    async deleteSplatCapture(splatId: string) {
        const response = await axios.delete(`${this.baseUrl}/api/v1/splats/${splatId}`);
        return response.data;
    }
}

export const apiService = ApiService.getInstance();
