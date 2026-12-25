package com.codewithhimanshu.Billing.Entitys;
 import lombok.*;
 import javax.persistence.*;

import com.codewithhimanshu.WhoCollumn.Who_collumn;

import java.time.LocalDateTime;
 import java.util.*;

 @Entity 
 @Data
 public class    CustomerRates_t extends Who_collumn{ 

 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 private Long id;

 private String rateCard;
 private String destination;
 private String numericPrefix;
 private String sellRate;
 private String blockMinDuration;
 private String initBlockRate;
 private String dateStart;
 private String dateEnd;
 private String enabled;
 private String dateAdded;
 private String dateModified;

 }