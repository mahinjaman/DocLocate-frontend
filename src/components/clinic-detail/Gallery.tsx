import { useMemo, useState } from 'react';
import { Box, Button } from '@mui/material';
import CollectionsRoundedIcon from '@mui/icons-material/CollectionsRounded';
import { useTranslation } from 'react-i18next';
import { Lightbox } from './Lightbox';
import type { ClinicImage } from '../../types/clinic';

interface GalleryProps {
  coverImage: string;
  gallery: ClinicImage[];
  alt: string;
}

/**
 * Fresha-style photo gallery: a large lead image with a column of thumbnails.
 * Clicking any image opens a full-screen lightbox of all photos.
 */
export function Gallery({ coverImage, gallery, alt }: GalleryProps): JSX.Element {
  const { t } = useTranslation();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [startIndex, setStartIndex] = useState(0);

  // The lightbox spans the cover plus every gallery image.
  const allImages = useMemo(
    () => [coverImage, ...gallery.map((image) => image.url)],
    [coverImage, gallery],
  );

  const openAt = (index: number): void => {
    setStartIndex(index);
    setLightboxOpen(true);
  };

  const thumbs = gallery.slice(0, 2);

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          display: 'grid',
          gap: 1,
          gridTemplateColumns: { xs: '1fr', md: thumbs.length > 0 ? '2fr 1fr' : '1fr' },
          borderRadius: 3,
          overflow: 'hidden',
          height: { xs: 240, sm: 320, md: 420 },
        }}
      >
        <Box
          component="img"
          src={coverImage}
          alt={alt}
          onClick={() => openAt(0)}
          sx={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
        />
        {thumbs.length > 0 && (
          <Box
            sx={{
              display: { xs: 'none', md: 'grid' },
              gap: 1,
              gridTemplateRows: `repeat(${thumbs.length}, 1fr)`,
            }}
          >
            {thumbs.map((image, index) => (
              <Box
                key={`${image.url}-${index}`}
                component="img"
                src={image.url}
                alt={`${alt} ${index + 2}`}
                onClick={() => openAt(index + 1)}
                sx={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
              />
            ))}
          </Box>
        )}

        {/* See-all button (shown when there's more than just the cover) */}
        {allImages.length > 1 && (
          <Button
            variant="contained"
            color="inherit"
            startIcon={<CollectionsRoundedIcon />}
            onClick={() => openAt(0)}
            sx={{
              position: 'absolute',
              bottom: 16,
              insetInlineEnd: 16,
              bgcolor: 'background.paper',
              color: 'text.primary',
              boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
              '&:hover': { bgcolor: 'background.paper' },
            }}
          >
            {t('detail.seeAllPhotos', { count: allImages.length })}
          </Button>
        )}
      </Box>

      <Lightbox
        images={allImages}
        index={startIndex}
        open={lightboxOpen}
        alt={alt}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setStartIndex}
      />
    </>
  );
}
