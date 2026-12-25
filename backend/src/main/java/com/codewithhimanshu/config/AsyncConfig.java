package com.codewithhimanshu.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 
 * NOTE: UploadManagementService no longer uses @Async (it's synchronous now
 * and very fast — just saves one DB record). But this class is still needed
 * if any other service in the project uses @Async.
 */
@Configuration
@EnableAsync
public class AsyncConfig {
}