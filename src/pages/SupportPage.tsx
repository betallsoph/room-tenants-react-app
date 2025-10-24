import {
  Box,
  Heading,
  Text,
  Card,
  Stack,
  Button,
  Flex,
  Badge,
  Link as ChakraLink,
  SimpleGrid,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

export function SupportPage() {
  const navigate = useNavigate();

  return (
    <Box>
      <Heading fontSize={{ base: '2xl', md: '3xl' }} color="gray.800" mb={{ base: 4, md: 6 }}>
        Trung tâm hỗ trợ cư dân
      </Heading>

      <Text color="gray.600" fontSize={{ base: 'sm', md: 'md' }} mb={{ base: 5, md: 8 }}>
        Chúng tôi luôn sẵn sàng hỗ trợ bạn 24/7. Chọn kênh liên hệ phù hợp hoặc tham khảo các câu hỏi
        thường gặp bên dưới.
      </Text>

      <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap={{ base: 4, md: 6 }}>
        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Box>
              <Heading fontSize="lg" color="gray.800">
                Liên hệ nhanh
              </Heading>
              <Text color="gray.600" fontSize="sm" mt={1}>
                Đội ngũ hỗ trợ trực ban luôn túc trực để giải quyết các tình huống khẩn cấp.
              </Text>
            </Box>
            <Stack gap={3}>
              <ChakraLink href="tel:1900636789" _hover={{ textDecoration: 'none' }}>
                <Button
                  colorScheme="red"
                  variant="solid"
                  w="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                  gap={3}
                >
                  <span>Hotline khẩn cấp</span>
                  <Badge colorScheme="red" borderRadius="full">
                    24/7
                  </Badge>
                </Button>
              </ChakraLink>
              <ChakraLink href="mailto:support@roomtenant.vn" _hover={{ textDecoration: 'none' }}>
                <Button colorScheme="blue" variant="outline" w="full">
                  Gửi email hỗ trợ
                </Button>
              </ChakraLink>
              <Button
                variant="ghost"
                colorScheme="blue"
                justifyContent="flex-start"
                onClick={() => navigate('/requests')}
              >
                Tạo yêu cầu bảo trì
              </Button>
            </Stack>
          </Card.Body>
        </Card.Root>

        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Box>
              <Heading fontSize="lg" color="gray.800">
                Câu hỏi thường gặp
              </Heading>
              <Text color="gray.600" fontSize="sm" mt={1}>
                Một vài chủ đề được cư dân quan tâm gần đây.
              </Text>
            </Box>
            <Stack gap={3} color="gray.700" fontSize="sm">
              <Box>
                <Text fontWeight="semibold">• Lịch bảo trì điện nước định kỳ</Text>
                <Text color="gray.500">
                  Bảo trì diễn ra vào thứ 3 tuần thứ 2 của tháng, thông báo chi tiết gửi qua ứng dụng.
                </Text>
              </Box>
              <Box>
                <Text fontWeight="semibold">• Hướng dẫn đăng ký thẻ giữ xe</Text>
                <Text color="gray.500">
                  Đăng ký trực tiếp trên ứng dụng ở mục Dịch vụ hoặc liên hệ quầy lễ tân tầng G.
                </Text>
              </Box>
              <Box>
                <Text fontWeight="semibold">• Chính sách gia hạn hợp đồng</Text>
                <Text color="gray.500">
                  Ban quản lý sẽ liên hệ trước 60 ngày để gia hạn. Bạn cũng có thể chủ động gửi yêu cầu.
                </Text>
              </Box>
            </Stack>
          </Card.Body>
        </Card.Root>

        <Card.Root>
          <Card.Body p={{ base: 4, md: 5 }} display="flex" flexDirection="column" gap={4}>
            <Box>
              <Heading fontSize="lg" color="gray.800">
                Trung tâm tài liệu
              </Heading>
              <Text color="gray.600" fontSize="sm" mt={1}>
                Tra cứu các biểu mẫu và quy định mới nhất của khu căn hộ.
              </Text>
            </Box>
            <Stack gap={3}>
              <ResourceRow
                label="Nội quy cư dân"
                description="Cập nhật ngày 01/01/2025"
                href="#"
              />
              <Box h="1px" bg="gray.100" borderRadius="full" />
              <ResourceRow
                label="Biểu mẫu đăng ký khách qua đêm"
                description="Tải về và gửi lại sau khi điền thông tin"
                href="#"
              />
              <Box h="1px" bg="gray.100" borderRadius="full" />
              <ResourceRow
                label="Hướng dẫn sử dụng ứng dụng"
                description="Tài liệu PDF gồm 8 trang"
                href="#"
              />
            </Stack>
          </Card.Body>
        </Card.Root>
      </SimpleGrid>
    </Box>
  );
}

function ResourceRow(props: { label: string; description: string; href: string }) {
  return (
    <Flex align="flex-start" justify="space-between" gap={4}>
      <Box>
        <Text fontWeight="medium" color="gray.700">
          {props.label}
        </Text>
        <Text fontSize="sm" color="gray.500">
          {props.description}
        </Text>
      </Box>
      <ChakraLink color="blue.500" fontSize="sm" href={props.href}>
        Tải xuống
      </ChakraLink>
    </Flex>
  );
}
