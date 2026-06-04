import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  LinearProgress,
  Rating,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import RateReviewRoundedIcon from '@mui/icons-material/RateReviewRounded';
import { useTranslation } from 'react-i18next';
import { useClinicReviews, useCreateReview } from '../../hooks/useClinics';
import type { Review } from '../../types/clinic';

interface ReviewsSectionProps {
  clinicId: string;
  rating: number;
  reviewsCount: number;
}

function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

/**
 * Reviews block: an overall score, a 5→1 star distribution, the list of
 * recent reviews, and a "Write a review" dialog that posts to the API.
 */
export function ReviewsSection({ clinicId, rating, reviewsCount }: ReviewsSectionProps): JSX.Element {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useClinicReviews(clinicId);
  const [dialogOpen, setDialogOpen] = useState(false);

  const distribution = data?.distribution ?? {};

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
        spacing={2}
      >
        <Typography variant="h5">{t('detail.reviews')}</Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RateReviewRoundedIcon />}
          onClick={() => setDialogOpen(true)}
        >
          {t('detail.writeReview')}
        </Button>
      </Stack>

      <Card>
        <CardContent>
          {/* Summary + distribution */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'center' }}>
            <Stack alignItems="center" sx={{ minWidth: 120 }}>
              <Typography variant="h2" sx={{ fontWeight: 800, lineHeight: 1 }}>
                {rating.toFixed(1)}
              </Typography>
              <Rating value={rating} precision={0.1} readOnly size="small" sx={{ mt: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                {t('detail.basedOn', { count: reviewsCount })}
              </Typography>
            </Stack>

            <Box sx={{ flexGrow: 1, width: '100%' }}>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = distribution[String(star)] ?? 0;
                const pct = reviewsCount > 0 ? (count / reviewsCount) * 100 : 0;
                return (
                  <Stack key={star} direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5 }}>
                    <Stack direction="row" spacing={0.25} alignItems="center" sx={{ width: 28 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        {star}
                      </Typography>
                      <StarRoundedIcon sx={{ fontSize: 13, color: 'secondary.main' }} />
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      sx={{
                        flexGrow: 1,
                        height: 8,
                        borderRadius: 999,
                        bgcolor: 'action.hover',
                        '& .MuiLinearProgress-bar': { bgcolor: 'secondary.main' },
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ width: 28, textAlign: 'end' }}>
                      {count}
                    </Typography>
                  </Stack>
                );
              })}
            </Box>
          </Stack>

          <Divider sx={{ my: 2.5 }} />

          {/* Review list */}
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={28} />
            </Box>
          ) : (
            <Stack spacing={2.5}>
              {(data?.items ?? []).map((review: Review) => (
                <Stack key={review.id} direction="row" spacing={2}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 44, height: 44 }}>
                    {review.author.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {review.author}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(review.createdAt, i18n.language)}
                      </Typography>
                    </Stack>
                    <Rating value={review.rating} readOnly size="small" sx={{ my: 0.25 }} />
                    <Typography variant="body2" color="text.secondary">
                      {review.comment}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <WriteReviewDialog clinicId={clinicId} open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </Box>
  );
}

function WriteReviewDialog({
  clinicId,
  open,
  onClose,
}: {
  clinicId: string;
  open: boolean;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const createReview = useCreateReview(clinicId);
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);

  const reset = (): void => {
    setAuthor('');
    setRating(5);
    setComment('');
    setDone(false);
    createReview.reset();
  };

  const handleClose = (): void => {
    reset();
    onClose();
  };

  const handleSubmit = (): void => {
    createReview.mutate(
      { author: author.trim(), rating: rating ?? 5, comment: comment.trim() },
      { onSuccess: () => setDone(true) },
    );
  };

  const valid = author.trim().length >= 2 && comment.trim().length >= 3 && Boolean(rating);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>{t('detail.writeReview')}</DialogTitle>
      <DialogContent dividers>
        {done ? (
          <Alert severity="success">{t('detail.reviewThanks')}</Alert>
        ) : (
          <Stack spacing={2.5} sx={{ pt: 0.5 }}>
            {createReview.isError && (
              <Alert severity="error">{(createReview.error as Error).message}</Alert>
            )}
            <Box>
              <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 600 }}>
                {t('detail.ratingLabel')}
              </Typography>
              <Rating value={rating} onChange={(_e, value) => setRating(value)} size="large" />
            </Box>
            <TextField
              label={t('detail.yourName')}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              fullWidth
            />
            <TextField
              label={t('detail.yourReview')}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              fullWidth
              multiline
              minRows={3}
            />
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="inherit">
          {done ? t('booking.done') : t('booking.back')}
        </Button>
        {!done && (
          <Button variant="contained" disabled={!valid || createReview.isPending} onClick={handleSubmit}>
            {createReview.isPending ? t('booking.submitting') : t('detail.submitReview')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
