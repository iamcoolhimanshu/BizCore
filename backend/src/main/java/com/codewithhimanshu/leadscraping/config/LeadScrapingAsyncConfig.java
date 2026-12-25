package com.codewithhimanshu.leadscraping.config;

import org.springframework.aop.interceptor.AsyncUncaughtExceptionHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.AsyncConfigurer;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.lang.reflect.Method;
import java.util.concurrent.Executor;

/**
 * Missing Features doc, section 2 (Async Processing - VERY HIGH priority).
 *
 * Google Maps / LinkedIn collection jobs can take several minutes (multiple paginated
 * API calls + connector round trips). Running them on this dedicated pool means the
 * "start job" REST calls return immediately with a QUEUED/RUNNING job, while the actual
 * scraping work (@Async on GoogleMapsScraperService.run / LinkedInScraperService.trigger)
 * happens in the background. Status is then polled via
 * GET /leadscraping/collection-jobs/get/{id}.
 */
@Configuration
public class LeadScrapingAsyncConfig implements AsyncConfigurer {

	@Bean(name = "leadScrapingExecutor")
	public Executor leadScrapingExecutor() {
		ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
		executor.setCorePoolSize(4);
		executor.setMaxPoolSize(16);
		executor.setQueueCapacity(200);
		executor.setThreadNamePrefix("lead-scraping-");
		executor.setWaitForTasksToCompleteOnShutdown(true);
		executor.setAwaitTerminationSeconds(30);
		executor.initialize();
		return executor;
	}

	@Override
	public Executor getAsyncExecutor() {
		return leadScrapingExecutor();
	}

	@Override
	public AsyncUncaughtExceptionHandler getAsyncUncaughtExceptionHandler() {
		return new AsyncUncaughtExceptionHandler() {
			@Override
			public void handleUncaughtException(Throwable ex, Method method, Object... params) {
				System.err.println("[LeadScraping][Async] Uncaught exception in " + method.getName()
						+ " with params " + java.util.Arrays.toString(params) + " -> " + ex.getMessage());
			}
		};
	}
}
