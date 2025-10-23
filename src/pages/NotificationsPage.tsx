import {
  Box,
  Heading,
  Text,
  Flex,
  Button,
  Stack,
  Badge,
  Card,
  IconButton,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import { useTenantContext } from '../contexts/TenantContext';
import { appToaster } from '../lib/toaster';

const categoryLabel: Record<string, string> = {
  announcement: 'Thông báo chung',
  maintenance: 'Bảo trì',
  billing: 'Hóa đơn',
  community: 'Cộng đồng',
};

const categoryColor: Record<string, string> = {
  announcement: 'gray',
  maintenance: 'orange',
  billing: 'blue',
  community: 'purple',
};

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export function NotificationsPage() {
  const { notifications, unreadNotifications, markNotificationAsRead, markAllNotificationsAsRead } =
    useTenantContext();

  const sortedNotifications = useMemo(
    () => [...notifications].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    [notifications],
  );

  const handleMarkAll = () => {
    if (unreadNotifications === 0) {
      appToaster.info({
        title: 'Không có thông báo mới',
        description: 'Tất cả thông báo đã được đọc.',
      });
      return;
    }

    markAllNotificationsAsRead();
    appToaster.success({
      title: 'Đã đánh dấu hoàn tất',
      description: 'Tất cả thông báo đã được đánh dấu là đã đọc.',
    });
  };

  const handleMarkOne = (id: string, isRead: boolean) => {
    if (isRead) return;
    markNotificationAsRead(id);
    appToaster.success({
      title: 'Đã lưu',
      description: 'Thông báo được đánh dấu là đã đọc.',
    });
  };

  return (
    <Box>
      <Flex
        align={{ base: 'stretch', sm: 'center' }}
        justify="space-between"
        direction={{ base: 'column', sm: 'row' }}
        gap={{ base: 3, sm: 0 }}
        mb={{ base: 4, md: 6 }}
      >
        <Box>
          <Heading fontSize={{ base: '2xl', md: '3xl' }} color="gray.800">
            Thông báo
          </Heading>
          <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
            Quản lý và theo dõi các cập nhật mới nhất từ ban quản lý.
          </Text>
        </Box>

        <Button
          onClick={handleMarkAll}
          variant="outline"
          colorScheme="blue"
          size={{ base: 'sm', md: 'md' }}
          w={{ base: 'full', sm: 'auto' }}
        >
          Đánh dấu đã đọc tất cả
        </Button>
      </Flex>

      <Card.Root mb={{ base: 5, md: 8 }}>
        <Card.Body p={{ base: 4, md: 5 }}>
          <Flex
            direction={{ base: 'column', md: 'row' }}
            justify="space-between"
            gap={{ base: 4, md: 6 }}
          >
            <Box>
              <Text fontSize="sm" color="gray.500">
                Thông báo chưa đọc
              </Text>
              <Text fontSize={{ base: '2xl', md: '3xl' }} fontWeight="bold" color="blue.600">
                {unreadNotifications}
              </Text>
            </Box>

            <Flex gap={3} wrap="wrap">
              {Object.entries(categoryLabel).map(([key, label]) => {
                const count = notifications.filter((notification) => notification.category === key)
                  .length;
                return (
                  <Badge
                    key={key}
                    colorScheme={categoryColor[key]}
                    variant="subtle"
                    fontSize="xs"
                    px={3}
                    py={1}
                    borderRadius="full"
                  >
                    {label}: {count}
                  </Badge>
                );
              })}
            </Flex>
          </Flex>
        </Card.Body>
      </Card.Root>

      <Stack gap={4}>
        {sortedNotifications.map((notification) => (
          <Card.Root key={notification.id} borderColor={notification.read ? 'gray.200' : 'blue.100'}>
            <Card.Body
              p={{ base: 4, md: 5 }}
              display="flex"
              flexDirection="column"
              gap={3}
              bg={notification.read ? 'white' : 'blue.50'}
            >
              <Flex align="flex-start" justify="space-between" gap={3}>
                <Box>
                  <Flex align="center" gap={3}>
                    <Badge colorScheme={categoryColor[notification.category]} borderRadius="full">
                      {categoryLabel[notification.category]}
                    </Badge>
                    {!notification.read && (
                      <Badge colorScheme="blue" borderRadius="full">
                        Mới
                      </Badge>
                    )}
                  </Flex>
                  <Heading mt={2} fontSize={{ base: 'md', md: 'lg' }} color="gray.800">
                    {notification.title}
                  </Heading>
                </Box>
                <IconButton
                  size="sm"
                  variant={notification.read ? 'ghost' : 'outline'}
                  colorScheme="blue"
                  aria-label="Đánh dấu đã đọc"
                  onClick={() => handleMarkOne(notification.id, notification.read)}
                >
                  {notification.read ? (
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9 12l2 2 4-4-1.414-1.414L11 11.172l-1.586-1.586L8 11l1 1z" />
                      <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM4 10a6 6 0 0112 0 6 6 0 01-12 0z" />
                    </svg>
                  )}
                </IconButton>
              </Flex>
              <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }}>
                {notification.content}
              </Text>
              <Text color="gray.500" fontSize="sm">
                {dateFormatter.format(notification.createdAt)}
              </Text>
            </Card.Body>
          </Card.Root>
        ))}
      </Stack>
    </Box>
  );
}
