package com.codewithhimanshu.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@Autowired(required = false)
	private MenuApiAuthorizationInterceptor menuApiAuthorizationInterceptor;

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		if (menuApiAuthorizationInterceptor != null) {
			registry.addInterceptor(menuApiAuthorizationInterceptor).addPathPatterns("/**");
		}
	}

	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {

		String uploadsLocation = "file:" + fileUploadProperties.getUploadRoot();

		registry.addResourceHandler("/uploads/**")
				.addResourceLocations(uploadsLocation, "classpath:/uploads/", "classpath:/META-INF/resources/uploads/")
				.setCachePeriod(3600);
		registry.addResourceHandler("/Files/**")
				.addResourceLocations(uploadsLocation, "classpath:/uploads/")
				.setCachePeriod(3600);
	}
}
