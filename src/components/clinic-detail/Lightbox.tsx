import { useCallback, useEffect } from 'react';
import { Box, Dialog, IconButton, Stack, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

interface LightboxProps {
  images: string[];
  index: number;
  open: boolean;
  alt: string;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

/**
 * Full-screen image lightbox with prev/next navigation, a counter, a
 * thumbnail strip, and keyboard support (←/→ to navigate, Esc to close).
 */
export function Lightbox({
  images,
  index,
  open,
  alt,
  onClose,
  onIndexChange,
}: LightboxProps): JSX.Element {
  const count = images.length;

  const goPrev = useCallback(() => {
    onIndexChange((index - 1 + count) % count);
  }, [index, count, onIndexChange]);

  const goNext = useCallback(() => {
    onIndexChange((index + 1) % count);
  }, [index, count, onIndexChange]);

  // Keyboard navigation while open.
  useEffect(() => {
    if (!open) {
      return;
    }
    const handler = (event: KeyboardEvent): void => {
      if (event.key === 'ArrowLeft') {
        goPrev();
      } else if (event.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, goPrev, goNext]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      PaperProps={{ sx: { bgcolor: 'rgba(10,12,16,0.97)' } }}
    >
      {/* Top bar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5, color: 'common.white' }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600, opacity: 0.85 }}>
          {count > 0 ? `${index + 1} / ${count}` : ''}
        </Typography>
        <IconButton onClick={onClose} sx={{ color: 'common.white' }}>
          <CloseRoundedIcon />
        </IconButton>
      </Stack>

      {/* Stage */}
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 1, sm: 8 },
          minHeight: 0,
        }}
      >
        {count > 1 && (
          <IconButton
            onClick={goPrev}
            sx={{
              position: 'absolute',
              insetInlineStart: { xs: 4, sm: 16 },
              color: 'common.white',
              bgcolor: 'rgba(255,255,255,0.08)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' },
            }}
          >
            <ChevronLeftRoundedIcon fontSize="large" />
          </IconButton>
        )}

        <Box
          component="img"
          src={images[index]}
          alt={alt}
          sx={{
            maxWidth: '100%',
            maxHeight: '78vh',
            objectFit: 'contain',
            borderRadius: 2,
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          }}
        />

        {count > 1 && (
          <IconButton
            onClick={goNext}
            sx={{
              position: 'absolute',
              insetInlineEnd: { xs: 4, sm: 16 },
              color: 'common.white',
              bgcolor: 'rgba(255,255,255,0.08)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' },
            }}
          >
            <ChevronRightRoundedIcon fontSize="large" />
          </IconButton>
        )}
      </Box>

      {/* Thumbnail strip */}
      {count > 1 && (
        <Stack
          direction="row"
          spacing={1}
          sx={{
            px: 2,
            py: 2,
            overflowX: 'auto',
            justifyContent: { sm: 'center' },
            '&::-webkit-scrollbar': { height: 6 },
            '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.2)', borderRadius: 3 },
          }}
        >
          {images.map((image, i) => (
            <Box
              key={`${image}-${i}`}
              component="img"
              src={image}
              alt={`${alt} ${i + 1}`}
              onClick={() => onIndexChange(i)}
              sx={{
                width: 72,
                height: 54,
                flexShrink: 0,
                objectFit: 'cover',
                borderRadius: 1.5,
                cursor: 'pointer',
                opacity: i === index ? 1 : 0.5,
                outline: i === index ? '2px solid white' : 'none',
                transition: 'opacity 150ms ease',
                '&:hover': { opacity: 1 },
              }}
            />
          ))}
        </Stack>
      )}
    </Dialog>
  );
}
