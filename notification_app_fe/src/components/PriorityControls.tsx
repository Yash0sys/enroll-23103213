import { Box, FormControl, InputLabel, Select, MenuItem, FormControlLabel, Switch } from '@mui/material';

interface Props {
  n: number;
  setN: (n: number) => void;
  typeFilter: string;
  setTypeFilter: (t: string) => void;
  unreadOnly: boolean;
  setUnreadOnly: (u: boolean) => void;
}

export function PriorityControls({ n, setN, typeFilter, setTypeFilter, unreadOnly, setUnreadOnly }: Props) {
  return (
    <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Top N</InputLabel>
        <Select
          value={n}
          label="Top N"
          onChange={(e) => setN(Number(e.target.value))}
        >
          <MenuItem value={10}>10</MenuItem>
          <MenuItem value={15}>15</MenuItem>
          <MenuItem value={20}>20</MenuItem>
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Type Filter</InputLabel>
        <Select
          value={typeFilter}
          label="Type Filter"
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <MenuItem value="">All Types</MenuItem>
          <MenuItem value="Placement">Placement</MenuItem>
          <MenuItem value="Result">Result</MenuItem>
          <MenuItem value="Event">Event</MenuItem>
        </Select>
      </FormControl>

      <FormControlLabel
        control={
          <Switch
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
          />
        }
        label="Unread Only"
      />
    </Box>
  );
}
