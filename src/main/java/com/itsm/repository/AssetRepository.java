package com.itsm.repository;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.itsm.entity.Asset;
import com.itsm.entity.AssetStatus;

@Repository
public interface AssetRepository extends JpaRepository<Asset, Long> {

    boolean existsByAssetTag(String assetTag);

    boolean existsByAssetTagAndIdNot(String assetTag, Long id);

    boolean existsBySerialNumber(String serialNumber);

    boolean existsBySerialNumberAndIdNot(
            String serialNumber, Long id);

    List<Asset> findAllByOrderByIdAsc();
    long countByStatus(AssetStatus status);
}