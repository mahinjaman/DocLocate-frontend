import { Link as RouterLink } from 'react-router-dom';
import { Avatar, Box, Card, CardActionArea, Stack, Typography } from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { useLanguage } from '../../hooks/useLanguage';
import { pickLocalized } from '../../utils/localized';
import type { TeamMember } from '../../types/clinic';

interface TeamSectionProps {
  clinicId: string;
  team: TeamMember[];
}

/**
 * Horizontal, scrollable row of team-member cards (Fresha-style). Each card
 * links to that member's own detail page.
 */
export function TeamSection({ clinicId, team }: TeamSectionProps): JSX.Element {
  const { language } = useLanguage();

  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        overflowX: 'auto',
        pb: 1,
        '&::-webkit-scrollbar': { height: 6 },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
      }}
    >
      {team.map((member, index) => (
        <Card
          key={index}
          sx={{
            flexShrink: 0,
            width: 170,
            transition: 'transform 160ms ease, box-shadow 160ms ease',
            '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 28px rgba(17,20,26,0.10)' },
          }}
        >
          <CardActionArea component={RouterLink} to={`/clinics/${clinicId}/team/${index}`}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Avatar
                src={member.avatar}
                alt={member.name}
                sx={{ width: 72, height: 72, mx: 'auto', mb: 1.5 }}
              />
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.25,
                  px: 1,
                  py: 0.25,
                  borderRadius: 999,
                  bgcolor: 'action.hover',
                  mb: 1,
                }}
              >
                <StarRoundedIcon sx={{ fontSize: 15, color: 'secondary.main' }} />
                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  {member.rating.toFixed(1)}
                </Typography>
              </Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                {member.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap display="block">
                {pickLocalized(member.title, language)}
              </Typography>
            </Box>
          </CardActionArea>
        </Card>
      ))}
    </Stack>
  );
}
