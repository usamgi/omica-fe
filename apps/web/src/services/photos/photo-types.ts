export interface UploadUrlRequest {
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  thumbnailSizeBytes: number;
}

export interface UploadTarget {
  uploadUrl: string;
  objectKey: string;
}

export interface UploadUrlResponse {
  original: UploadTarget;
  thumbnail: UploadTarget;
}

export interface PhotoCreateRequest {
  dailyMissionId: number;
  originalObjectKey: string;
  thumbnailObjectKey: string;
  roomIds: string[];
  /** 비어 있으면 서버가 `null`로 둡니다. */
  caption: string;
}

export interface PhotoCreateResponse {
  photoId: string;
}
