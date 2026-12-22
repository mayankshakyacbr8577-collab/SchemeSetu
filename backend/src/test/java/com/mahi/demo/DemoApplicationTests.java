package com.mahi.demo;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(classes = DemoApplication.class, properties = {
		"spring.datasource.url=jdbc:h2:mem:schemesetutest;DB_CLOSE_DELAY=-1",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"groq.api.key=test-key",
		"groq.api.url=http://localhost",
		"groq.api.model=test-model"
})
class DemoApplicationTests {

	@Test
	void contextLoads() {
	}

}
