import { Box, Flex } from '@chakra-ui/react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { BottomNavbar } from './BottomNavbar';

export function Layout() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = window.localStorage.getItem('room-tenant-auth');
    if (!token) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  return (
    <Flex minH="100vh" bg="gray.50">
      <Sidebar />

      <Box flex="1" ml={{ base: 0, lg: 60 }} w={{ base: '100%', lg: 'auto' }}>
        <Box
          as="main"
          p={{ base: 4, md: 6 }}
          pb={{ base: 20, lg: 6 }}
          maxW="1280px"
          mx="auto"
          w="100%"
        >
          <Outlet />
        </Box>
      </Box>

      <BottomNavbar />
    </Flex>
  );
}
