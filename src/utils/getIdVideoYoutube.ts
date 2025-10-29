const getIdVideoYoutube = (videoUrl: string | undefined): string | undefined => {
  if (videoUrl) {
    const nameParamIdVideo = '?v=';
    const findIndexNameId = videoUrl.indexOf(nameParamIdVideo);

    if (findIndexNameId !== -1) {
      return videoUrl.substring(findIndexNameId + nameParamIdVideo.length);
    }

    return videoUrl;
  }

  return videoUrl;
};

export default getIdVideoYoutube;
