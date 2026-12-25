package com.codewithhimanshu.logging;

import java.util.concurrent.TimeUnit;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.AfterThrowing;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.Data;

@Data
@Component
public class LoggingAspect {
	
	Logger logger = LoggerFactory.getLogger(LoggingAspect.class);

	// static Logger logger = LogManager.getLogger(LoggingAspect.class.getName());

	// handle before after together
	@Around("anyClasses()")
	public Object LoggingAdvice(ProceedingJoinPoint pjp) throws Throwable {
		String className = pjp.getTarget().getClass().toString();
		// String methodName = pjp.getSignature().getName();
		String methodSignature = pjp.getSignature().toString();
		String methodName = methodSignature(methodSignature);
		Object[] args = pjp.getArgs();
		// object into json format
		ObjectMapper mapper = new ObjectMapper();
		String json = mapper.writeValueAsString(args);
		logger.info("Executing : " + className + " : " + methodName);
		logger.debug("Arguments: " + args);
		Object object = pjp.proceed();
		logger.info("Execution complete: " + className + " : " + methodName);
		logger.debug(className + " : " + methodName + " Response: " + json);
		return object;
	}

	
	@AfterReturning("anyClasses()")
	public void afterMethodCall(JoinPoint joinPoint) throws JsonProcessingException {
		String className = joinPoint.getTarget().getClass().toString();
		String methodSignature = joinPoint.getSignature().toString();
		String methodName = methodSignature(methodSignature);
		Object[] args = joinPoint.getArgs();
		// object into json format
		ObjectMapper mapper = new ObjectMapper();
		String json = mapper.writeValueAsString(args);
		logger.info("Successfully Executed: " + className + " : " + methodName);
	}

	// handle exception
	@AfterThrowing(pointcut = "anyClasses()", throwing = "ex")
	public void errorHandling(JoinPoint joinPoint, Exception ex) throws JsonProcessingException {
		String className = joinPoint.getTarget().getClass().toString();
		// String methodName = joinPoint.getSignature().getName();
		String methodSignature = joinPoint.getSignature().toString();
		String methodName = methodSignature(methodSignature);
		Object[] args = joinPoint.getArgs();
		// object into json format
		ObjectMapper mapper = new ObjectMapper();
		String json = mapper.writeValueAsString(args);
		logger.debug(className + " : " + methodName + "Arguments: " + json);
		logger.error("Some Exception Happens: " + className + " : " + methodName);
		logger.error(ex.getMessage());
	}

	// any package, any class, any method inside com.codewithhimanshu
	@Pointcut("execution(* com.codewithhimanshu.*.*.*(..)) && !@annotation(com.codewithhimanshu.logging.NoLogging)")
	public void packagePointcut() {
	}
	// any public class
	@Pointcut("within(com.codewithhimanshu..*) && !@annotation(com.codewithhimanshu.logging.NoLogging)")
	private void anyClasses() {}
	

	// problem in config class
	@Pointcut("!within(com.codewithhimanshu.config..*)")
	private void configOperations() {
	}
	
	@Around("@annotation(com.codewithhimanshu.logging.LogExecutionTime)")
	public Object logExecutionTime(ProceedingJoinPoint joinPoint) throws Throwable {
	    long start = System.currentTimeMillis();

	    Object proceed = joinPoint.proceed();

	    long executionTime = System.currentTimeMillis() - start;
	    
	    long seconds = TimeUnit.MILLISECONDS.toSeconds(executionTime);
	    long minutes = (executionTime/1000)/60;

	    System.out.println(joinPoint.getSignature() + " executed in " + seconds + "sec(" + minutes + " Mins)");
	    return proceed;
	}
	
	
	

	static String methodSignature(String name) {
		name = name.substring(name.lastIndexOf(".") + 1);
		return name;
	}
	
	

//	// any public class
//	@Pointcut("execution(public * *(..))")
//	private void anyPublicOperation() {}
}
