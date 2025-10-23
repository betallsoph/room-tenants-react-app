import {
  Box,
  Heading,
  Text,
  Card,
  Stack,
  Avatar,
  Flex,
  Badge,
  Button,
  SimpleGrid,
} from '@chakra-ui/react';
import { useTenantContext } from '../contexts/TenantContext';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

export function ProfilePage() {
  const { profile } = useTenantContext();

  return (
    <Box>
      <Heading fontSize={{ base: '2xl', md: '3xl' }} color="gray.800" mb={{ base: 4, md: 6 }}>
        Hồ sơ của tôi
      </Heading>

      <SimpleGrid columns={{ base: 1, lg: 2 }} gap={{ base: 4, md: 6 }} mb={{ base: 6, md: 8 }}>
        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Flex align={{ base: 'flex-start', sm: 'center' }} gap={4} direction={{ base: 'column', sm: 'row' }}>
              <Avatar.Root size="xl" bg="blue.500" color="white">
                {profile.avatarUrl && (
                  <Avatar.Image src={profile.avatarUrl} alt={profile.fullName} />
                )}
                <Avatar.Fallback name={profile.fullName} />
              </Avatar.Root>
              <Box>
                <Heading fontSize="lg" color="gray.800">
                  {profile.fullName}
                </Heading>
                <Text color="gray.500" fontSize="sm">
                  Cư dân phòng {profile.room.roomNumber}, {profile.room.block}
                </Text>
                <Badge
                  variant="subtle"
                  colorScheme="blue"
                  mt={2}
                  borderRadius="full"
                  px={3}
                  py={1}
                >
                  Cư trú từ {dateFormatter.format(profile.moveInDate)}
                </Badge>
              </Box>
            </Flex>
            <Box h="1px" bg="gray.100" borderRadius="full" />
            <Stack gap={3}>
              <InfoRow label="Số điện thoại" value={profile.phone} />
              <InfoRow label="Email" value={profile.email} />
              <InfoRow label="Liên hệ khẩn cấp" value={`${profile.emergencyContact.name} (${profile.emergencyContact.relation})`} />
              <InfoRow label="Điện thoại khẩn cấp" value={profile.emergencyContact.phone} />
            </Stack>
            <Flex gap={3} wrap="wrap">
              <Button colorScheme="blue" size="sm">
                Cập nhật thông tin
              </Button>
              <Button variant="outline" colorScheme="blue" size="sm">
                Đổi mật khẩu
              </Button>
            </Flex>
          </Card.Body>
        </Card.Root>

        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Heading fontSize="lg" color="gray.800">
              Thông tin hợp đồng
            </Heading>
            <Stack gap={3}>
              <InfoRow label="Tòa nhà" value={profile.room.building} />
              <InfoRow label="Block" value={profile.room.block} />
              <InfoRow label="Phòng" value={profile.room.roomNumber} />
              <InfoRow label="Tầng" value={profile.room.floor.toString()} />
              <InfoRow label="Diện tích" value={`${profile.room.area} m²`} />
            </Stack>
            <Box h="1px" bg="gray.100" borderRadius="full" />
            <Stack gap={3}>
              <InfoRow label="Ngày bắt đầu" value={dateFormatter.format(profile.moveInDate)} />
              <InfoRow label="Ngày kết thúc" value={dateFormatter.format(profile.contractEndDate)} />
              <InfoRow label="Tiền cọc" value={currencyFormatter.format(profile.deposit)} />
              <InfoRow label="Tiền thuê tháng" value={currencyFormatter.format(profile.monthlyRent)} />
            </Stack>
          </Card.Body>
        </Card.Root>
      </SimpleGrid>

      <Card.Root>
        <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
          <Heading fontSize="lg" color="gray.800">
            Thành viên trong phòng
          </Heading>
          <Stack gap={3}>
            {profile.room.roommates.map((roommate) => (
              <Flex
                key={roommate.id}
                align={{ base: 'flex-start', sm: 'center' }}
                justify="space-between"
                gap={3}
                direction={{ base: 'column', sm: 'row' }}
              >
                <Flex align="center" gap={3}>
                  <Avatar.Root size="sm">
                    <Avatar.Fallback name={roommate.fullName} />
                  </Avatar.Root>
                  <Box>
                    <Text fontWeight="medium" color="gray.800">
                      {roommate.fullName}
                    </Text>
                    <Text color="gray.500" fontSize="sm">
                      {roommate.phone}
                    </Text>
                  </Box>
                </Flex>
                <Badge variant="subtle" colorScheme="gray" borderRadius="full">
                  Roomate
                </Badge>
              </Flex>
            ))}
          </Stack>
        </Card.Body>
      </Card.Root>
    </Box>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Flex align="center" justify="space-between" gap={4}>
      <Text color="gray.500" fontSize="sm">
        {label}
      </Text>
      <Text fontWeight="medium" color="gray.800">
        {value}
      </Text>
    </Flex>
  );
}
