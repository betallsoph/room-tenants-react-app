import { Box, Flex, Icon, Text, Badge } from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import type { JSX } from 'react';
import { useTenantContext } from '../contexts/TenantContext';

const HomeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
  </svg>
);

const BellIcon = () => (
  <svg width="24" height="24" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 2a6 6 0 00-6 6v2.586l-.707.707A1 1 0 004 13h12a1 1 0 00.707-1.707L16 10.586V8a6 6 0 00-6-6z" />
    <path d="M12 16a2 2 0 11-4 0h4z" />
  </svg>
);

const InvoiceIcon = () => (
  <svg width="24" height="24" viewBox="0 0 20 20" fill="currentColor">
    <path d="M4 2a2 2 0 00-2 2v12l3-1.5L8 16l3-1.5L14 16l3-1.5L20 16V4a2 2 0 00-2-2H4z" />
    <path d="M7 7a1 1 0 011-1h6a1 1 0 110 2H8a1 1 0 01-1-1zM7 10a1 1 0 100 2h3a1 1 0 100-2H7z" />
  </svg>
);

const RequestIcon = () => (
  <svg width="24" height="24" viewBox="0 0 20 20" fill="currentColor">
    <path d="M3 4a2 2 0 012-2h5a1 1 0 01.894.553l.724 1.447H15a2 2 0 012 2v1.076A6.002 6.002 0 0110 17a6.002 6.002 0 01-7-5.924V6a2 2 0 012-2h1.382l.724-1.447A1 1 0 017 2h3a2 2 0 012 2h-1v1H5a1 1 0 00-1 1v2h12V6a1 1 0 00-1-1h-2a1 1 0 110-2h2a3 3 0 013 3v3a6 6 0 01-8.22 5.657L8.5 15H5a1 1 0 110-2h2.764l.447-.894A1 1 0 019.118 12H5a1 1 0 110-2h4a1 1 0 01.894.553L12 12.118l1.447-2.671A1 1 0 0114.382 9H17v1a4 4 0 11-8 0V6a2 2 0 012-2h-1V3a1 1 0 00-1-1H5z" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="24" height="24" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 2a5 5 0 100 10 5 5 0 000-10zM3 18a7 7 0 0114 0v1H3v-1z" clipRule="evenodd" />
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
  { name: 'Tài khoản', path: '/profile', icon: ProfileIcon },
];

export function BottomNavbar() {
  const location = useLocation();
  const { unreadNotifications } = useTenantContext();

  return (
    <Box
      as="nav"
      pos="fixed"
      bottom="0"
      left="0"
      right="0"
      bg="white"
      borderTop="1px"
      borderColor="gray.200"
      display={{ base: 'block', lg: 'none' }}
      zIndex="30"
      boxShadow="0 -2px 10px rgba(0, 0, 0, 0.05)"
    >
      <Flex justify="space-around" align="center" h="16">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));

          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                textDecoration: 'none',
                color: isActive ? '#3182CE' : '#718096',
                transition: 'all 0.2s',
                minWidth: 0,
                position: 'relative',
              }}
            >
              <Icon
                as={item.icon}
                mb={1}
                boxSize={6}
                color={isActive ? 'blue.500' : 'gray.500'}
              />
              {item.showBadge && unreadNotifications > 0 && (
                <Badge
                  colorScheme="blue"
                  borderRadius="full"
                  fontSize="xs"
                  position="absolute"
                  top="6px"
                  right="22%"
                  px={1.5}
                >
                  {unreadNotifications}
                </Badge>
              )}
              <Text fontSize="xs" fontWeight={isActive ? 600 : 400}>
                {item.name}
              </Text>
            </Link>
          );
        })}
      </Flex>
    </Box>
  );
}
