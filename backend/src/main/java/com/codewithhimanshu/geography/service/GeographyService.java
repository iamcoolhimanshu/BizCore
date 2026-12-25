package com.codewithhimanshu.geography.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.geography.entity.*;
import com.codewithhimanshu.geography.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
public class GeographyService {

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private CountryMasterRepository countryRepo;
	@Autowired
	private StateMasterRepository stateRepo;
	@Autowired
	private DistrictMasterRepository districtRepo;
	@Autowired
	private CityMasterRepository cityRepo;
	@Autowired
	private GeographyDefinitionRepository definitionRepo;

	private final ObjectMapper objectMapper = new ObjectMapper();

	private Long getOrgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public GeographyDefinition getDefinition() {
		Long orgId = getOrgId();
		if (orgId == null) {
			return buildDefaultDefinition(null);
		}
		return definitionRepo.findByOrgId(orgId).orElseGet(() -> buildDefaultDefinition(orgId));
	}

	public GeographyDefinition saveDefinition(GeographyDefinition incoming) {
		Long orgId = getOrgId();
		if (orgId == null) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
					"Authentication required to save geography definition.");
		}

		GeographyDefinition def = definitionRepo.findByOrgId(orgId).orElseGet(() -> {
			GeographyDefinition d = new GeographyDefinition();
			d.setOrgId(orgId);
			return d;
		});

		if (incoming.getFieldDefinitions() != null) {
			validateFieldDefinitionsJson(incoming.getFieldDefinitions());
			def.setFieldDefinitions(incoming.getFieldDefinitions());
		} else {
			def.setFieldDefinitions(null);
		}

		if (incoming.getIsActive() != null)
			def.setIsActive(incoming.getIsActive());

		return definitionRepo.save(def);
	}

	private GeographyDefinition buildDefaultDefinition(Long orgId) {
		GeographyDefinition d = new GeographyDefinition();
		d.setOrgId(orgId);
		// Default empty — frontend will show empty table on first use
		d.setFieldDefinitions(null);
		d.setIsActive(true);
		return d;
	}

	private void validateFieldDefinitionsJson(String json) {
		try {
			objectMapper.readValue(json, new TypeReference<List<Map<String, Object>>>() {
			});
		} catch (Exception e) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"fieldDefinitions must be a valid JSON array of field objects.");
		}
	}

	public List<CountryMaster> getAllCountries() {
		Long orgId = getOrgId();
		return orgId != null ? countryRepo.findByOrgIdAndIsActiveTrue(orgId) : countryRepo.findByIsActiveTrue();
	}

	public CountryMaster getCountryById(Long id) {
		return countryRepo.findById(id).orElseThrow(() -> new RuntimeException("Country not found: " + id));
	}

	public CountryMaster saveCountry(CountryMaster c) {
		Long orgId = getOrgId();
		if (orgId != null)
			c.setOrgId(orgId);
		boolean dup = (orgId != null) ? countryRepo.existsByCountryNameIgnoreCaseAndOrgId(c.getCountryName(), orgId)
				: countryRepo.existsByCountryNameIgnoreCase(c.getCountryName());
		if (dup)
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"Country '" + c.getCountryName() + "' already exists.");
		return countryRepo.save(c);
	}

	public CountryMaster updateCountry(Long id, CountryMaster c) {
		CountryMaster existing = getCountryById(id);
		existing.setCountryName(c.getCountryName());
		existing.setCountryCode(c.getCountryCode());
		existing.setIsActive(c.getIsActive());
		return countryRepo.save(existing);
	}

	public void deleteCountry(Long id) {
		countryRepo.deleteById(id);
	}

	public List<StateMaster> getAllStates() {
		Long orgId = getOrgId();
		return orgId != null ? stateRepo.findByOrgId(orgId) : stateRepo.findByIsActiveTrue();
	}

	public List<StateMaster> getStatesByCountry(Long countryId) {
		return stateRepo.findByCountryIdAndIsActiveTrue(countryId);
	}

	public StateMaster getStateById(Long id) {
		return stateRepo.findById(id).orElseThrow(() -> new RuntimeException("State not found: " + id));
	}

	public StateMaster saveState(StateMaster s) {
		Long orgId = getOrgId();
		if (orgId != null)
			s.setOrgId(orgId);
		return stateRepo.save(s);
	}

	public StateMaster updateState(Long id, StateMaster s) {
		StateMaster existing = getStateById(id);
		existing.setCountryId(s.getCountryId());
		existing.setStateName(s.getStateName());
		existing.setStateCode(s.getStateCode());
		existing.setIsActive(s.getIsActive());
		return stateRepo.save(existing);
	}

	public void deleteState(Long id) {
		stateRepo.deleteById(id);
	}

	public List<DistrictMaster> getAllDistricts() {
		Long orgId = getOrgId();
		return orgId != null ? districtRepo.findByOrgId(orgId) : districtRepo.findByIsActiveTrue();
	}

	public List<DistrictMaster> getDistrictsByState(Long stateId) {
		return districtRepo.findByStateIdAndIsActiveTrue(stateId);
	}

	public DistrictMaster getDistrictById(Long id) {
		return districtRepo.findById(id).orElseThrow(() -> new RuntimeException("District not found: " + id));
	}

	public DistrictMaster saveDistrict(DistrictMaster d) {
		Long orgId = getOrgId();
		if (orgId != null)
			d.setOrgId(orgId);
		if (districtRepo.existsByDistrictNameIgnoreCaseAndStateId(d.getDistrictName(), d.getStateId())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"District '" + d.getDistrictName() + "' already exists in this state.");
		}
		return districtRepo.save(d);
	}

	public DistrictMaster updateDistrict(Long id, DistrictMaster d) {
		DistrictMaster existing = getDistrictById(id);
		existing.setStateId(d.getStateId());
		existing.setDistrictName(d.getDistrictName());
		existing.setIsActive(d.getIsActive());
		return districtRepo.save(existing);
	}

	public void deleteDistrict(Long id) {
		districtRepo.deleteById(id);
	}

	public List<CityMaster> getAllCities() {
		Long orgId = getOrgId();
		return orgId != null ? cityRepo.findByOrgId(orgId) : cityRepo.findByIsActiveTrue();
	}

	public List<CityMaster> getCitiesByDistrict(Long districtId) {
		return cityRepo.findByDistrictIdAndIsActiveTrue(districtId);
	}

	public List<CityMaster> getCitiesByPostalCode(String postalCode) {
		return cityRepo.findByPostalCode(postalCode);
	}

	public CityMaster getCityById(Long id) {
		return cityRepo.findById(id).orElseThrow(() -> new RuntimeException("City not found: " + id));
	}

	public CityMaster saveCity(CityMaster c) {
		Long orgId = getOrgId();
		if (orgId != null)
			c.setOrgId(orgId);
		return cityRepo.save(c);
	}

	public CityMaster updateCity(Long id, CityMaster c) {
		CityMaster existing = getCityById(id);
		existing.setDistrictId(c.getDistrictId());
		existing.setCityName(c.getCityName());
		existing.setPostalCode(c.getPostalCode());
		existing.setIsActive(c.getIsActive());
		return cityRepo.save(existing);
	}

	public void deleteCity(Long id) {
		cityRepo.deleteById(id);
	}

	public java.util.Map<String, Object> resolvePostalCode(String postalCode) {
		if (postalCode == null || postalCode.trim().isEmpty()) {
			return null;
		}
		String cleanPin = postalCode.trim();
		List<CityMaster> cities = cityRepo.findByPostalCode(cleanPin);
		if (cities == null || cities.isEmpty()) {
			return null;
		}
		CityMaster city = cities.get(0);
		java.util.Map<String, Object> res = new java.util.HashMap<>();
		res.put("postalCode", cleanPin);
		res.put("cityId", city.getId());
		res.put("cityName", city.getCityName());

		if (city.getDistrictId() != null) {
			districtRepo.findById(city.getDistrictId()).ifPresent(dist -> {
				res.put("districtId", dist.getId());
				res.put("districtName", dist.getDistrictName());
				if (dist.getStateId() != null) {
					stateRepo.findById(dist.getStateId()).ifPresent(state -> {
						res.put("stateId", state.getId());
						res.put("stateName", state.getStateName());
						res.put("stateCode", state.getStateCode());
						if (state.getCountryId() != null) {
							countryRepo.findById(state.getCountryId()).ifPresent(country -> {
								res.put("countryId", country.getId());
								res.put("countryName", country.getCountryName());
								res.put("countryCode", country.getCountryCode());
							});
						}
					});
				}
			});
		}
		return res;
	}
}