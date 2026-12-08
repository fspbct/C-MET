import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`cmet-tabpanel-${index}`}
      aria-labelledby={`cmet-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

/**
 * Accessible Tabs Navigation Section
 * @param {{ tabs: Array<{ label: string, content: React.ReactNode, icon?: React.ReactElement }> }} props
 */
export default function TabsSection({ tabs = [] }) {
  const [value, setValue] = useState(0);

  const handleChange = (_, newValue) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="Content section tabs"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.95rem',
              py: 1.5,
            },
          }}
        >
          {tabs.map((tab, idx) => (
            <Tab
              key={tab.label}
              label={tab.label}
              icon={tab.icon}
              iconPosition="start"
              id={`cmet-tab-${idx}`}
              aria-controls={`cmet-tabpanel-${idx}`}
            />
          ))}
        </Tabs>
      </Box>

      {tabs.map((tab, idx) => (
        <TabPanel key={tab.label} value={value} index={idx}>
          {tab.content}
        </TabPanel>
      ))}
    </Box>
  );
}
