import { Box, VStack, Link as ChakraLink, Icon, Text, Flex, Button, Badge } from '@chakra-ui/react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCallback } from 'react';
import type { JSX } from 'react';
import { appToaster } from '../lib/toaster';
import { useTenantContext } from '../contexts/TenantContext';

const HomeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
  </svg>
);

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 2a6 6 0 00-6 6v2.586l-.707.707A1 1 0 004 13h12a1 1 0 00.707-1.707L16 10.586V8a6 6 0 00-6-6z" />
    <path d="M12 16a2 2 0 11-4 0h4z" />
  </svg>
);

const InvoiceIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M4 2a2 2 0 00-2 2v12l3-1.5L8 16l3-1.5L14 16l3-1.5L20 16V4a2 2 0 00-2-2H4zm2 5a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H7z"
      clipRule="evenodd"
    />
  </svg>
);

const RequestIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path d="M3 4a2 2 0 012-2h5a1 1 0 01.894.553l.724 1.447H15a2 2 0 012 2v1.076A6.002 6.002 0 0110 17a6.002 6.002 0 01-7-5.924V6a2 2 0 012-2h1.382l.724-1.447A1 1 0 017 2h3a2 2 0 012 2v1H5a1 1 0 00-1 1v2h12V6a1 1 0 00-1-1h-2a1 1 0 110-2h2a3 3 0 013 3v3a6 6 0 01-8.22 5.657L8.5 15H5a1 1 0 110-2h2.764l.447-.894A1 1 0 019.118 12H5a1 1 0 110-2h4a1 1 0 01.894.553L12 12.118 13.447 9.447A1 1 0 0114.382 9H17v1a4 4 0 11-8 0V6a2 2 0 012-2h-1V3a1 1 0 00-1-1H5a2 2 0 00-2 2v3a1 1 0 002 0V4z" />
  </svg>
);

const SupportIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path d="M18 10a8 8 0 10-9 7.938V18a2 2 0 104 0 1 1 0 00-2-1h-.01a6 6 0 11.368-11.99A3 3 0 0118 8a2 2 0 002 2v1a2 2 0 01-4 0v-1.5a.5.5 0 10-1 0V11a3 3 0 006 0v-1a4 4 0 00-3-3.874V6a5 5 0 00-5-5H8.874a8 8 0 109.126 9z" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 2a5 5 0 100 10 5 5 0 000-10zM3 18a7 7 0 0114 0v1H3v-1z" clipRule="evenodd" />
  </svg>
);

const LogoutIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14 17l1.41-1.41L12.83 13H21v-2h-8.17l2.58-2.59L14 7l-5 5 5 5zm-8 3h6v-2H8V6h4V4H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

interface NavItem {
  name: string;
  path: string;
  icon: () => JSX.Element;
  showBadge?: boolean;
}

const navItems: NavItem[] = [
  { name: 'Trang chủ', path: '/', icon: HomeIcon },
  { name: 'Thông báo', path: '/notifications', icon: BellIcon, showBadge: true },
  { name: 'Hóa đơn', path: '/invoices', icon: InvoiceIcon },
  { name: 'Yêu cầu', path: '/requests', icon: RequestIcon },
  { name: 'Hỗ trợ', path: '/support', icon: SupportIcon },
  { name: 'Tài khoản', path: '/profile', icon: ProfileIcon },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { unreadNotifications } = useTenantContext();

  const handleLogout = useCallback(() => {
    window.localStorage.removeItem('room-tenant-auth');
    window.sessionStorage.removeItem('room-tenant-auth');
    appToaster.info({
      title: 'Đã đăng xuất',
      description: 'Hẹn gặp lại bạn trong ứng dụng Room Tenant!',
    });
    navigate('/login', { replace: true });
  }, [navigate]);

  return (
    <Box
      as="nav"
      pos="fixed"
      left="0"
      w="60"
      h="full"
      bg="white"
      borderRight="1px"
      borderColor="gray.200"
      display={{ base: 'none', lg: 'flex' }}
      flexDirection="column"
      zIndex="20"
    >
      <Box px={4} py={6} borderBottom="1px" borderColor="gray.200">
        <Text fontSize="xl" fontWeight="bold" color="blue.600">
          Room Tenant
        </Text>
        <Text fontSize="sm" color="gray.500">
          Cư dân thông minh
        </Text>
      </Box>

      <Flex direction="column" flex="1" justify="space-between">
        <VStack align="stretch" gap={1} p={4} pt={6} flex="1">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            return (
              <ChakraLink key={item.path} asChild>
                <Link
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: '0.375rem',
                    backgroundColor: isActive ? '#EBF8FF' : 'transparent',
                    color: isActive ? '#3182CE' : '#4A5568',
                    fontWeight: isActive ? 600 : 400,
                    transition: 'all 0.2s',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(event) => {
                    if (!isActive) event.currentTarget.style.backgroundColor = '#F7FAFC';
                  }}
                  onMouseLeave={(event) => {
                    if (!isActive) event.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Flex align="center" gap={3}>
                    <Icon as={item.icon} />
                    <span>{item.name}</span>
                  </Flex>

                  {item.showBadge && unreadNotifications > 0 && (
                    <Badge colorScheme="blue" borderRadius="full" fontSize="xs" px={2}>
                      {unreadNotifications}
                    </Badge>
                  )}
                </Link>
              </ChakraLink>
            );
          })}
        </VStack>

        <Box p={4} pt={0}>
          <Button
            onClick={handleLogout}
            w="full"
            variant="outline"
            colorScheme="gray"
            display="flex"
            alignItems="center"
            justifyContent="center"
            gap={2}
          >
            <Icon as={LogoutIcon} boxSize={4} />
            Đăng xuất
          </Button>
        </Box>
      </Flex>
    </Box>
  );
}
